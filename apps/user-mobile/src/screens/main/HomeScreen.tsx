import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Image,
  ActivityIndicator, RefreshControl, Alert, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, CompositeNavigationProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { agentsApi, Agent } from '../../services/api/agents.api';
import { callsApi } from '../../services/api/calls.api';
import { RootStackParamList } from '../../navigation/RootNavigator';
import { useAppSelector } from '../../store/hooks';
import { MainTabParamList } from '../../navigation/MainNavigator';
import LogoMark from '../../components/LogoMark';
import { COLORS } from '../../constants/theme';
import { getAgentAvatar } from '../../utils/avatarUtils';

type NavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  StackNavigationProp<RootStackParamList>
>;

const AgentCard = ({
  agent,
  onCall,
  onViewProfile,
}: {
  agent: Agent;
  onCall: (type: 'audio' | 'video') => void;
  onViewProfile: () => void;
}) => {
  const isOnline = agent.status === 'active';
  const isBusy = agent.status === 'busy';

  return (
    <TouchableOpacity style={styles.card} onPress={onViewProfile} activeOpacity={0.92}>
      {/* Avatar */}
      <View style={[styles.avatarWrap, isOnline && styles.avatarWrapOnline]}>
        <Image
          source={{ uri: agent.profileImage || getAgentAvatar(agent.name, agent.languages) }}
          style={styles.avatar}
          resizeMode="cover"
        />
      </View>

      {/* Info */}
      <View style={styles.cardInfo}>
        <View style={styles.nameRow}>
          <Text style={styles.agentName}>{agent.name}</Text>
          <Text style={styles.agentAge}>, {agent.age}</Text>
        </View>
        <View style={styles.metaRow}>
          {isOnline ? (
            <View style={styles.onlineBadge}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineBadgeText}>Online</Text>
            </View>
          ) : isBusy ? (
            <View style={[styles.onlineBadge, styles.busyBadge]}>
              <Text style={styles.busyBadgeText}>Busy</Text>
            </View>
          ) : (
            <Text style={styles.offlineText}>Offline</Text>
          )}
          <View style={styles.ratingPill}>
            <Ionicons name="star" size={10} color={COLORS.gold} />
            <Text style={styles.ratingText}>{agent.rating.toFixed(1)}</Text>
          </View>
        </View>
        <View style={styles.langRow}>
          {agent.languages.slice(0, 2).map(l => (
            <Text key={l} style={styles.langText}>{l}</Text>
          ))}
        </View>
      </View>

      {/* Call buttons */}
      {isOnline ? (
        <View style={styles.callBtns}>
          <TouchableOpacity style={styles.videoCallBtn} onPress={(e) => { e.stopPropagation?.(); onCall('video'); }} activeOpacity={0.8}>
            <LinearGradient
              colors={['#FF8FA3', '#C84B99']}
              style={styles.callBtnGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="videocam" size={15} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={styles.audioCallBtn} onPress={(e) => { e.stopPropagation?.(); onCall('audio'); }} activeOpacity={0.8}>
            <Ionicons name="call" size={15} color={COLORS.green} />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.unavailableIcon}>
          <Ionicons name="time-outline" size={20} color={COLORS.textMuted} />
        </View>
      )}
    </TouchableOpacity>
  );
};

const HomeScreen = () => {
  const navigation = useNavigation<NavProp>();
  const userLanguage = useAppSelector(s => s.user.currentUser?.language ?? 'en');
  const statusOverrides = useAppSelector(s => s.agent.statusOverrides);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadAgents = useCallback(async (reset = false) => {
    try {
      const currentPage = reset ? 1 : page;
      const res = await agentsApi.listAgents({ page: currentPage, language: userLanguage });
      if (reset) {
        setAgents(res.agents);
        setPage(2);
      } else {
        setAgents(prev => [...prev, ...res.agents]);
        setPage(currentPage + 1);
      }
      setHasMore(currentPage < res.totalPages);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Could not load companions';
      Alert.alert('Error', msg);
      console.error('loadAgents error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, userLanguage]);

  useEffect(() => { loadAgents(true); }, [userLanguage]);

  const onRefresh = () => { setRefreshing(true); loadAgents(true); };

  const handleViewProfile = (agent: Agent) => {
    navigation.navigate('AgentDetail', {
      agentId: agent.id,
      agentName: agent.name,
      agentImage: agent.profileImage ?? undefined,
    });
  };

  const handleCall = async (agent: Agent, callType: 'audio' | 'video') => {
    if (actionLoading) return;
    setActionLoading(true);
    try {
      const callData = await callsApi.initiateCall(agent.id, callType);
      navigation.navigate('Call', {
        callId: callData.callId,
        channelName: callData.channelName,
        token: callData.token,
        agoraAppId: callData.agoraAppId,
        callType,
        agentId: agent.id,
        agentName: agent.name,
        agentImage: agent.profileImage,
        chargedAmount: callData.chargedAmount,
        isFirstCall: callData.isFirstCall,
        remainingBalance: callData.remainingBalance,
        language: userLanguage,
        triedAgentIds: [],
      });
    } catch (err: any) {
      Alert.alert('Cannot Call', err?.response?.data?.message || 'Could not start call');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFindMatch = async () => {
    if (actionLoading) return;
    setActionLoading(true);
    try {
      const match = await agentsApi.findMatch({ language: userLanguage });
      Alert.alert(
        '✨ Match Found!',
        `${match.name}, ${match.age}\n\n${match.matchReason}\n\nFirst call ₹${match.chargeAmount}`,
        [
          { text: 'Skip', style: 'cancel' },
          { text: '📹 Video Call', onPress: () => handleCall({ ...match, id: match.agentId, profileImage: match.profileImage } as any, 'video') },
          { text: '📞 Audio Call', onPress: () => handleCall({ ...match, id: match.agentId, profileImage: match.profileImage } as any, 'audio') },
        ]
      );
    } catch (err: any) {
      Alert.alert('No Match', err?.response?.data?.message || 'No companions available right now');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
        <LinearGradient colors={['#1B0A2C', COLORS.bg]} style={StyleSheet.absoluteFillObject} />
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Finding companions for you...</Text>
      </View>
    );
  }

  const onlineCount = agents.filter(a => (statusOverrides[a.id] ?? a.status) === 'active').length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#130920" />

      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
          colors={['#130920', '#0D0E1C']}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.headerTop}>
          <LogoMark size={32} showText horizontal textColor={COLORS.textPrimary} />
          <View style={styles.onlinePill}>
            <View style={styles.onlineDotHeader} />
            <Text style={styles.onlinePillText}>{onlineCount} online</Text>
          </View>
        </View>
        <Text style={styles.headerHeadline}>
          Feeling Lonely?{'\n'}
          <Text style={styles.headerAccent}>Give a Call</Text>
        </Text>
      </View>

      {/* List */}
      <FlatList
        data={agents}
        keyExtractor={a => a.id}
        renderItem={({ item }) => {
          const liveStatus = statusOverrides[item.id];
          const agent = liveStatus ? { ...item, status: liveStatus } : item;
          return (
            <AgentCard
              agent={agent}
              onCall={(type) => handleCall(agent, type)}
              onViewProfile={() => handleViewProfile(agent)}
            />
          );
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        onEndReached={() => { if (hasMore && !loading) loadAgents(); }}
        onEndReachedThreshold={0.3}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="heart-dislike-outline" size={52} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No companions available</Text>
            <Text style={styles.emptySub}>Pull down to refresh</Text>
          </View>
        }
      />

      {/* Find a Friend — compact centered pill at bottom */}
      <View style={styles.bottomCta}>
        <TouchableOpacity onPress={handleFindMatch} disabled={actionLoading} activeOpacity={0.88}>
          <LinearGradient
            colors={['#FF8FA3', '#FF6B9D', '#C84B99']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.findBtnGrad}
          >
            {actionLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="sparkles" size={16} color="#fff" />
                <Text style={styles.findBtnText}>Find a Friend</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  loadingScreen: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { color: COLORS.textSecondary, fontSize: 15 },

  header: {
    paddingTop: 52, paddingHorizontal: 22, paddingBottom: 18,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, overflow: 'hidden',
  },
  headerTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 14,
  },
  onlinePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.surface2, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: COLORS.border,
  },
  onlineDotHeader: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.green },
  onlinePillText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 12 },
  headerHeadline: { fontSize: 27, fontWeight: '800', color: COLORS.textPrimary, lineHeight: 35, letterSpacing: -0.5 },
  headerAccent: { color: COLORS.primary },

  list: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 96 },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    padding: 14, gap: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  avatarWrap: {
    borderRadius: 32, borderWidth: 2, borderColor: COLORS.border, overflow: 'hidden',
  },
  avatarWrapOnline: { borderColor: COLORS.green },
  avatar: { width: 58, height: 58 },

  cardInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 5 },
  agentName: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  agentAge: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  onlineBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(0,212,106,0.12)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10,
  },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.green },
  onlineBadgeText: { color: COLORS.green, fontSize: 11, fontWeight: '700' },
  busyBadge: { backgroundColor: 'rgba(255,179,71,0.12)' },
  busyBadgeText: { color: COLORS.gold, fontSize: 11, fontWeight: '700' },
  offlineText: { color: COLORS.textMuted, fontSize: 11 },
  ratingPill: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(255,179,71,0.1)', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10,
  },
  ratingText: { color: COLORS.gold, fontSize: 11, fontWeight: '700' },
  langRow: { flexDirection: 'row', gap: 6 },
  langText: { color: COLORS.textMuted, fontSize: 11, textTransform: 'capitalize' },

  callBtns: { flexDirection: 'column', gap: 8, alignItems: 'center' },
  videoCallBtn: { borderRadius: 12, overflow: 'hidden' },
  callBtnGrad: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  audioCallBtn: {
    width: 38, height: 38, borderRadius: 12,
    borderWidth: 1.5, borderColor: COLORS.green,
    alignItems: 'center', justifyContent: 'center',
  },
  unavailableIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },

  emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { color: COLORS.textSecondary, fontSize: 17, fontWeight: '600' },
  emptySub: { color: COLORS.textMuted, fontSize: 13 },

  bottomCta: {
    position: 'absolute', bottom: 18, left: 0, right: 0,
    alignItems: 'center',
  },
  findBtnGrad: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 14, paddingHorizontal: 40,
    borderRadius: 32,
  },
  findBtnText: { color: '#fff', fontSize: 15, fontWeight: '800', letterSpacing: 0.2 },
});

export default HomeScreen;
