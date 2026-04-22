import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert, StatusBar, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { callsApi } from '../../services/api/calls.api';
import { RootStackParamList } from '../../navigation/RootNavigator';
import { COLORS } from '../../constants/theme';
import { getAgentAvatar } from '../../utils/avatarUtils';

type NavProp = StackNavigationProp<RootStackParamList>;

interface CallRecord {
  id: string;
  callType: 'audio' | 'video';
  status: string;
  durationSeconds: number;
  totalCharge: number;
  isFirstCall: boolean;
  createdAt: string;
  agent?: {
    id: string;
    name: string;
    profileImage: string | null;
    languages: string[];
  };
}

const formatDuration = (secs: number) => {
  if (!secs) return '0s';
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const CallItem = ({ item, onCallAgain }: { item: CallRecord; onCallAgain: (type: 'audio' | 'video') => void }) => {
  const agentName = item.agent?.name ?? 'Unknown';
  const agentImage = item.agent?.profileImage;
  const agentLanguages = item.agent?.languages ?? [];
  const isEnded = item.status === 'ended';
  const isMissed = item.status === 'initiated' || item.status === 'missed';

  return (
    <View style={styles.card}>
      {/* Avatar */}
      <Image
        source={{ uri: agentImage || getAgentAvatar(agentName, agentLanguages) }}
        style={styles.avatar}
      />

      {/* Info */}
      <View style={styles.cardInfo}>
        <View style={styles.nameRow}>
          <Text style={styles.agentName}>{agentName}</Text>
          {item.isFirstCall && (
            <View style={styles.firstCallBadge}>
              <Text style={styles.firstCallBadgeText}>First</Text>
            </View>
          )}
        </View>
        <View style={styles.metaRow}>
          <Ionicons
            name={item.callType === 'video' ? 'videocam-outline' : 'call-outline'}
            size={12}
            color={COLORS.textMuted}
          />
          <Text style={styles.metaText}>
            {isMissed ? 'Missed' : formatDuration(item.durationSeconds)}
          </Text>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.metaText}>{formatDate(item.createdAt)}</Text>
        </View>
        {isEnded && item.totalCharge != null && (
          <Text style={styles.chargeText}>₹{parseFloat(String(item.totalCharge)).toFixed(2)} charged</Text>
        )}
      </View>

      {/* Call again buttons */}
      {item.agent && (
        <View style={styles.callBtns}>
          <TouchableOpacity style={styles.callBtn} onPress={() => onCallAgain('video')} activeOpacity={0.8}>
            <LinearGradient colors={['#FF8FA3', '#C84B99']} style={styles.callBtnGrad}>
              <Ionicons name="videocam" size={14} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={styles.audioBtn} onPress={() => onCallAgain('audio')} activeOpacity={0.8}>
            <Ionicons name="call" size={14} color={COLORS.green} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const CallHistoryScreen = () => {
  const navigation = useNavigation<NavProp>();
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const data = await callsApi.getHistory();
      setCalls(data as CallRecord[]);
    } catch {
      Alert.alert('Error', 'Could not load call history');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const handleCallAgain = async (call: CallRecord, callType: 'audio' | 'video') => {
    if (!call.agent || actionLoading) return;
    setActionLoading(true);
    try {
      const callData = await callsApi.initiateCall(call.agent.id, callType);
      navigation.navigate('Call', {
        callId: callData.callId,
        channelName: callData.channelName,
        token: callData.token,
        agoraAppId: callData.agoraAppId,
        callType,
        agentName: call.agent.name,
        agentImage: call.agent.profileImage ?? undefined,
        chargedAmount: callData.chargedAmount,
        isFirstCall: callData.isFirstCall,
        remainingBalance: callData.remainingBalance,
      });
    } catch (err: any) {
      Alert.alert('Cannot Call', err?.response?.data?.message || 'Could not start call');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#130920" />

      <FlatList
        data={calls}
        keyExtractor={c => c.id}
        renderItem={({ item }) => (
          <CallItem item={item} onCallAgain={(type) => handleCallAgain(item, type)} />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); loadHistory(); }}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <LinearGradient colors={['#130920', '#0D0E1C']} style={StyleSheet.absoluteFillObject} />
            <Text style={styles.headerTitle}>Call History</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="call-outline" size={52} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No calls yet</Text>
            <Text style={styles.emptySub}>Your call history will appear here</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  listContent: { paddingBottom: 32 },

  header: {
    paddingTop: 52, paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, overflow: 'hidden',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16, marginHorizontal: 16, marginTop: 10,
    flexDirection: 'row', alignItems: 'center',
    padding: 14, gap: 12,
    borderWidth: 1, borderColor: COLORS.border,
  },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.surface2 },

  cardInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  agentName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  firstCallBadge: {
    backgroundColor: 'rgba(255,107,157,0.15)', paddingHorizontal: 7, paddingVertical: 2,
    borderRadius: 8, borderWidth: 1, borderColor: COLORS.primary,
  },
  firstCallBadgeText: { color: COLORS.primary, fontSize: 10, fontWeight: '700' },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 3 },
  metaText: { color: COLORS.textMuted, fontSize: 12 },
  dot: { color: COLORS.textMuted, fontSize: 12 },
  chargeText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },

  callBtns: { flexDirection: 'column', gap: 7, alignItems: 'center' },
  callBtn: { borderRadius: 10, overflow: 'hidden' },
  callBtnGrad: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  audioBtn: {
    width: 34, height: 34, borderRadius: 10,
    borderWidth: 1.5, borderColor: COLORS.green,
    alignItems: 'center', justifyContent: 'center',
  },

  emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { color: COLORS.textSecondary, fontSize: 17, fontWeight: '600' },
  emptySub: { color: COLORS.textMuted, fontSize: 13 },
});

export default CallHistoryScreen;
