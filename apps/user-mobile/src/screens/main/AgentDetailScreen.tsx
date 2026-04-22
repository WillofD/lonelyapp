import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  ActivityIndicator, Alert, StatusBar, ScrollView, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootNavigator';
import { agentsApi, Agent } from '../../services/api/agents.api';
import { callsApi } from '../../services/api/calls.api';
import { useAppSelector } from '../../store/hooks';
import { socketService } from '../../services/socket/SocketService';
import { COLORS } from '../../constants/theme';
import { getAgentAvatar } from '../../utils/avatarUtils';

type Props = StackScreenProps<RootStackParamList, 'AgentDetail'>;

const { width } = Dimensions.get('window');
const HEADER_HEIGHT = 320;

const AgentDetailScreen = ({ route, navigation }: Props) => {
  const { agentId, agentName, agentImage } = route.params;
  const statusOverrides = useAppSelector(s => s.agent.statusOverrides);
  const userLanguage = useAppSelector(s => s.user.currentUser?.language ?? 'en');
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [calling, setCalling] = useState(false);

  useEffect(() => {
    agentsApi.getAgent(agentId)
      .then(data => setAgent(data))
      .catch(() => Alert.alert('Error', 'Could not load profile'))
      .finally(() => setLoading(false));
  }, [agentId]);

  const liveStatus = statusOverrides[agentId] ?? agent?.status;
  const isOnline = liveStatus === 'active';
  const isBusy = liveStatus === 'busy';

  const handleCall = async (callType: 'audio' | 'video') => {
    if (calling) return;
    setCalling(true);
    try {
      const callData = await callsApi.initiateCall(agentId, callType);
      navigation.replace('Call', {
        callId: callData.callId,
        channelName: callData.channelName,
        token: callData.token,
        agoraAppId: callData.agoraAppId,
        callType,
        agentId,
        agentName: agent?.name ?? agentName,
        agentImage: agent?.profileImage ?? agentImage,
        chargedAmount: callData.chargedAmount,
        isFirstCall: callData.isFirstCall,
        remainingBalance: callData.remainingBalance,
        language: userLanguage,
        triedAgentIds: [],
      });
    } catch (err: any) {
      Alert.alert('Cannot Call', err?.response?.data?.message || 'Could not start call');
    } finally {
      setCalling(false);
    }
  };

  const displayName = agent?.name ?? agentName;
  const displayImage = agent?.profileImage ?? agentImage;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Hero image */}
        <View style={styles.hero}>
          <Image
            source={{ uri: displayImage || getAgentAvatar(displayName, agent?.languages ?? []) }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(13,14,28,0.6)', COLORS.bg]}
            locations={[0.3, 0.7, 1]}
            style={StyleSheet.absoluteFillObject}
          />

          {/* Back button */}
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>

          {/* Name + status overlay */}
          <View style={styles.heroBottom}>
            <View style={styles.heroNameRow}>
              <Text style={styles.heroName}>{displayName}</Text>
              {agent?.age ? <Text style={styles.heroAge}>, {agent.age}</Text> : null}
              {agent?.isVerified && (
                <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} style={{ marginLeft: 6 }} />
              )}
            </View>
            <View style={styles.statusRow}>
              {isOnline ? (
                <View style={styles.onlineBadge}>
                  <View style={styles.onlineDot} />
                  <Text style={styles.onlineBadgeText}>Online</Text>
                </View>
              ) : isBusy ? (
                <View style={[styles.onlineBadge, styles.busyBadge]}>
                  <Text style={styles.busyBadgeText}>In a call</Text>
                </View>
              ) : (
                <View style={styles.offlineBadge}>
                  <Text style={styles.offlineText}>Offline</Text>
                </View>
              )}
              {loading && <ActivityIndicator size="small" color={COLORS.primary} style={{ marginLeft: 8 }} />}
            </View>
          </View>
        </View>

        {/* Stats row */}
        {agent && (
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                <Ionicons name="star" size={14} color={COLORS.gold} /> {agent.rating.toFixed(1)}
              </Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{agent.totalCalls}</Text>
              <Text style={styles.statLabel}>Calls</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{agent.languages.length}</Text>
              <Text style={styles.statLabel}>Languages</Text>
            </View>
          </View>
        )}

        {/* Bio */}
        {agent?.bio ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bioText}>{agent.bio}</Text>
          </View>
        ) : null}

        {/* Languages */}
        {agent?.languages?.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Speaks</Text>
            <View style={styles.chipRow}>
              {agent.languages.map(lang => (
                <View key={lang} style={styles.chip}>
                  <Text style={styles.chipText}>{lang}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Specialties */}
        {agent?.specialties?.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Specialties</Text>
            <View style={styles.chipRow}>
              {agent.specialties.map(s => (
                <View key={s} style={[styles.chip, styles.specialtyChip]}>
                  <Text style={[styles.chipText, styles.specialtyChipText]}>{s}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Pricing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing</Text>
          <View style={styles.pricingCard}>
            <View style={styles.pricingRow}>
              <Ionicons name="gift-outline" size={18} color={COLORS.primary} />
              <Text style={styles.pricingLabel}>First call (5 min)</Text>
              <Text style={styles.pricingValue}>₹1</Text>
            </View>
            <View style={styles.pricingDivider} />
            <View style={styles.pricingRow}>
              <Ionicons name="refresh-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.pricingLabel}>Regular calls</Text>
              <Text style={styles.pricingValue}>₹10 / 5 min</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Fixed call buttons at bottom */}
      <View style={styles.callBar}>
        <TouchableOpacity
          style={[styles.callButton, styles.audioButton, (!isOnline || calling) && styles.callButtonDisabled]}
          onPress={() => handleCall('audio')}
          disabled={!isOnline || calling}
          activeOpacity={0.85}
        >
          <Ionicons name="call" size={20} color={isOnline ? COLORS.green : COLORS.textMuted} />
          <Text style={[styles.callButtonText, !isOnline && styles.callButtonTextDisabled]}>Audio</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.callButton, styles.videoButton, (!isOnline || calling) && styles.callButtonDisabled]}
          onPress={() => handleCall('video')}
          disabled={!isOnline || calling}
          activeOpacity={0.85}
        >
          {calling ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <LinearGradient
                colors={isOnline ? ['#FF8FA3', '#C84B99'] : [COLORS.surface2, COLORS.surface2]}
                style={styles.videoButtonGrad}
              >
                <Ionicons name="videocam" size={20} color={isOnline ? '#fff' : COLORS.textMuted} />
                <Text style={[styles.callButtonText, !isOnline && styles.callButtonTextDisabled]}>
                  {isBusy ? 'Busy' : isOnline ? 'Video' : 'Offline'}
                </Text>
              </LinearGradient>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  hero: { width, height: HEADER_HEIGHT, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  backBtn: {
    position: 'absolute', top: 52, left: 16,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroBottom: { position: 'absolute', bottom: 20, left: 20, right: 20 },
  heroNameRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 8 },
  heroName: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  heroAge: { fontSize: 20, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },

  statusRow: { flexDirection: 'row', alignItems: 'center' },
  onlineBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(0,212,106,0.2)', paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 12, borderWidth: 1, borderColor: COLORS.green,
  },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.green },
  onlineBadgeText: { color: COLORS.green, fontSize: 13, fontWeight: '700' },
  busyBadge: { backgroundColor: 'rgba(255,179,71,0.2)', borderColor: COLORS.gold },
  busyBadgeText: { color: COLORS.gold, fontSize: 13, fontWeight: '700' },
  offlineBadge: {
    backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  offlineText: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },

  statsRow: {
    flexDirection: 'row', marginHorizontal: 16, marginTop: 4, marginBottom: 8,
    backgroundColor: COLORS.surface, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: COLORS.border,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 2 },
  statLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 },
  statDivider: { width: 1, backgroundColor: COLORS.border },

  section: { paddingHorizontal: 16, marginTop: 16 },
  sectionTitle: {
    fontSize: 11, fontWeight: '700', color: COLORS.textMuted,
    letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 10,
  },
  bioText: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 22 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: COLORS.surface, paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: COLORS.border,
  },
  chipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
  specialtyChip: { borderColor: COLORS.primary, backgroundColor: 'rgba(255,107,157,0.08)' },
  specialtyChipText: { color: COLORS.primary },

  pricingCard: {
    backgroundColor: COLORS.surface, borderRadius: 16,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  pricingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  pricingLabel: { flex: 1, fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  pricingValue: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  pricingDivider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 16 },

  callBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: 12,
    backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border,
    paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 28,
  },
  callButton: {
    flex: 1, height: 54, borderRadius: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  audioButton: {
    borderWidth: 1.5, borderColor: COLORS.green,
    backgroundColor: 'rgba(0,212,106,0.08)',
  },
  videoButton: { overflow: 'hidden' },
  videoButtonGrad: {
    flex: 1, width: '100%', height: '100%',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: 16, gap: 8,
  },
  callButtonDisabled: { opacity: 0.45 },
  callButtonText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  callButtonTextDisabled: { color: COLORS.textMuted },
});

export default AgentDetailScreen;
