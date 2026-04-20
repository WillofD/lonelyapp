import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert, Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { agentsApi, Agent } from '../../services/api/agents.api';
import { callsApi } from '../../services/api/calls.api';
import { RootStackParamList } from '../../navigation/RootNavigator';

type NavProp = StackNavigationProp<RootStackParamList, 'Main'>;

const PINK = '#FF6B9D';

const AgentCard = ({ agent, onCall }: { agent: Agent; onCall: (type: 'audio' | 'video') => void }) => {
  const isOnline = agent.status === 'active';
  const isBusy = agent.status === 'busy';

  return (
    <View style={styles.card}>
      <View style={styles.avatarWrap}>
        {agent.profileImage
          ? <Image source={{ uri: agent.profileImage }} style={styles.avatar} />
          : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarInitial}>{agent.name.charAt(0)}</Text>
            </View>
          )
        }
        <View style={[styles.statusDot, isOnline ? styles.dotOnline : isBusy ? styles.dotBusy : styles.dotOffline]} />
      </View>

      <View style={styles.cardMid}>
        <Text style={styles.agentName}>{agent.name}, {agent.age}</Text>
        <View style={styles.ratingRow}>
          <Text style={styles.star}>★</Text>
          <Text style={styles.ratingText}>{agent.rating.toFixed(1)}</Text>
          <Text style={styles.callsText}>  {agent.totalCalls} calls</Text>
        </View>
        <View style={styles.langRow}>
          {agent.languages.slice(0, 3).map(l => (
            <View key={l} style={styles.langChip}>
              <Text style={styles.langText}>{l.toUpperCase()}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.bio} numberOfLines={2}>{agent.bio}</Text>
      </View>

      {isOnline && (
        <View style={styles.callBtns}>
          <TouchableOpacity style={styles.callBtn} onPress={() => onCall('video')}>
            <Text style={styles.callBtnIcon}>📹</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.callBtn, styles.callBtnAudio]} onPress={() => onCall('audio')}>
            <Text style={styles.callBtnIcon}>📞</Text>
          </TouchableOpacity>
        </View>
      )}
      {isBusy && (
        <View style={styles.busyBadge}>
          <Text style={styles.busyText}>Busy</Text>
        </View>
      )}
    </View>
  );
};

const HomeScreen = () => {
  const navigation = useNavigation<NavProp>();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadAgents = useCallback(async (reset = false) => {
    try {
      const currentPage = reset ? 1 : page;
      const res = await agentsApi.listAgents({ page: currentPage });
      if (reset) {
        setAgents(res.agents);
        setPage(2);
      } else {
        setAgents(prev => [...prev, ...res.agents]);
        setPage(currentPage + 1);
      }
      setHasMore(currentPage < res.totalPages);
    } catch {
      Alert.alert('Error', 'Could not load agents');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page]);

  useEffect(() => { loadAgents(true); }, []);

  const onRefresh = () => { setRefreshing(true); loadAgents(true); };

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
        agentName: agent.name,
        agentImage: agent.profileImage,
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

  const handleFindMatch = async () => {
    if (actionLoading) return;
    setActionLoading(true);
    try {
      const match = await agentsApi.findMatch();
      Alert.alert(
        '✨ Match Found!',
        `${match.name}, ${match.age}\n\n${match.matchReason}\n\nFirst call ₹${match.chargeAmount}`,
        [
          { text: 'Skip', style: 'cancel' },
          { text: '📹 Video Call', onPress: () => handleCall({ ...match, id: match.agentId } as any, 'video') },
          { text: '📞 Audio Call', onPress: () => handleCall({ ...match, id: match.agentId } as any, 'audio') },
        ]
      );
    } catch (err: any) {
      Alert.alert('No Match', err?.response?.data?.message || 'No agents available right now');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PINK} />
        <Text style={styles.loadingText}>Finding friends for you...</Text>
      </View>
    );
  }

  const onlineCount = agents.filter(a => a.status === 'active').length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Find a Friend 👋</Text>
          <Text style={styles.headerSub}>{onlineCount} agent{onlineCount !== 1 ? 's' : ''} online now</Text>
        </View>
        <TouchableOpacity style={styles.matchBtn} onPress={handleFindMatch} disabled={actionLoading}>
          {actionLoading
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.matchBtnText}>✨ Match Me</Text>
          }
        </TouchableOpacity>
      </View>

      <FlatList
        data={agents}
        keyExtractor={a => a.id}
        renderItem={({ item }) => (
          <AgentCard agent={item} onCall={(type) => handleCall(item, type)} />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PINK} />}
        onEndReached={() => { if (hasMore && !loading) loadAgents(); }}
        onEndReachedThreshold={0.3}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyText}>No agents available right now 😔</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  loadingText: { color: '#6B7280', marginTop: 12, fontSize: 15 },
  header: {
    backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#1F2937' },
  headerSub: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  matchBtn: {
    backgroundColor: PINK, paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 20, minWidth: 110, alignItems: 'center',
  },
  matchBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  list: { padding: 12, paddingBottom: 20 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14,
    flexDirection: 'row', alignItems: 'center', marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  avatarWrap: { position: 'relative', marginRight: 12 },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  avatarPlaceholder: { backgroundColor: '#FCE7F3', alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 24, fontWeight: 'bold', color: PINK },
  statusDot: {
    width: 13, height: 13, borderRadius: 7,
    position: 'absolute', bottom: 1, right: 1,
    borderWidth: 2, borderColor: '#fff',
  },
  dotOnline: { backgroundColor: '#10B981' },
  dotBusy: { backgroundColor: '#F59E0B' },
  dotOffline: { backgroundColor: '#9CA3AF' },
  cardMid: { flex: 1 },
  agentName: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 3 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  star: { color: '#F59E0B', fontSize: 13 },
  ratingText: { fontSize: 13, fontWeight: '600', color: '#1F2937', marginLeft: 2 },
  callsText: { fontSize: 12, color: '#9CA3AF' },
  langRow: { flexDirection: 'row', marginBottom: 5, flexWrap: 'wrap', gap: 4 },
  langChip: { backgroundColor: '#EFF6FF', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  langText: { fontSize: 10, color: '#3B82F6', fontWeight: '600' },
  bio: { fontSize: 12, color: '#6B7280', lineHeight: 17 },
  callBtns: { flexDirection: 'column', gap: 8, marginLeft: 8 },
  callBtn: {
    backgroundColor: PINK, width: 42, height: 42,
    borderRadius: 21, alignItems: 'center', justifyContent: 'center',
  },
  callBtnAudio: { backgroundColor: '#10B981' },
  callBtnIcon: { fontSize: 18 },
  busyBadge: {
    backgroundColor: '#FEF3C7', paddingHorizontal: 10,
    paddingVertical: 6, borderRadius: 10, marginLeft: 8,
  },
  busyText: { color: '#D97706', fontWeight: '600', fontSize: 12 },
  emptyText: { color: '#9CA3AF', fontSize: 16 },
});

export default HomeScreen;
