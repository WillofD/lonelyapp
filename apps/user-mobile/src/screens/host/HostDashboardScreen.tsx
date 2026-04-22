import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, ActivityIndicator, Alert, Modal, Vibration,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  setHostOnline, setIncomingCall, clearIncomingCall,
  updateHostProfile,
} from '../../store/slices/hostSlice';
import { hostApi, HostEarnings } from '../../services/api/host.api';
import { socketService as SocketService } from '../../services/socket/SocketService';
import { COLORS } from '../../constants/theme';

const TEAL = COLORS.teal;
const TEAL_DARK = COLORS.tealDark;

const StatCard = ({ icon, label, value, color }: any) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: color + '22' }]}>
      <Ionicons name={icon} size={20} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const HostDashboardScreen = () => {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(s => s.host.profile);
  const isOnline = useAppSelector(s => s.host.isOnline);
  const incomingCall = useAppSelector(s => s.host.incomingCall);
  const accessToken = useAppSelector(s => s.auth.accessToken);

  const [earnings, setEarnings] = useState<HostEarnings | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [countdown, setCountdown] = useState(15);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    loadEarnings();
    if (accessToken) {
      SocketService.connect(accessToken);
      SocketService.onIncomingCall((data) => {
        dispatch(setIncomingCall(data));
        Vibration.vibrate([0, 400, 200, 400]);
      });
    }
    return () => {
      SocketService.disconnect();
    };
  }, [accessToken]);

  useEffect(() => {
    if (incomingCall) {
      setCountdown(15);
      countdownRef.current = setInterval(() => {
        setCountdown(c => {
          if (c <= 1) {
            handleRejectCall();
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    } else {
      if (countdownRef.current) clearInterval(countdownRef.current);
    }
    return () => { if (countdownRef.current) clearInterval(countdownRef.current); };
  }, [!!incomingCall]);

  const loadEarnings = async () => {
    try {
      const data = await hostApi.getEarnings();
      setEarnings(data);
    } catch {
      // Non-fatal
    }
  };

  const toggleOnline = async () => {
    setLoadingStatus(true);
    try {
      const updated = await hostApi.setOnlineStatus(!isOnline);
      dispatch(setHostOnline(updated.status === 'active'));
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not update status');
    } finally {
      setLoadingStatus(false);
    }
  };

  const handleAcceptCall = () => {
    if (!incomingCall) return;
    dispatch(clearIncomingCall());
    // In production: emit socket accept event + navigate to call screen
    SocketService.acceptCall(incomingCall.callId);
  };

  const handleRejectCall = () => {
    if (!incomingCall) return;
    SocketService.rejectCall(incomingCall.callId);
    dispatch(clearIncomingCall());
  };

  const todayEarnings = earnings?.availableBalance ?? 0;
  const totalCalls = profile?.totalCalls ?? 0;
  const totalMins = profile?.totalMinutes ?? 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071A14" />
      <LinearGradient colors={['#071A14', COLORS.bg]} style={StyleSheet.absoluteFillObject} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            {isOnline ? '🟢 You\'re Online' : '⚫ You\'re Offline'}
          </Text>
          <Text style={styles.name}>{profile?.name ?? 'Host'}</Text>
        </View>
        <View style={[styles.ratingBadge]}>
          <Ionicons name="star" size={14} color="#FFB347" />
          <Text style={styles.ratingText}>{(profile?.rating ?? 0).toFixed(1)}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshing={false}
      >
        {/* Go Online / Offline Toggle */}
        <TouchableOpacity
          style={[styles.onlineToggle, isOnline && styles.onlineToggleActive]}
          onPress={toggleOnline}
          disabled={loadingStatus}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={isOnline ? [TEAL, TEAL_DARK] : [COLORS.surface2, COLORS.surface3]}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          {loadingStatus ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons
                name={isOnline ? 'radio-button-on' : 'radio-button-off'}
                size={28}
                color={isOnline ? '#fff' : COLORS.textMuted}
              />
              <View>
                <Text style={[styles.toggleTitle, !isOnline && styles.toggleTitleOff]}>
                  {isOnline ? 'Tap to Go Offline' : 'Tap to Go Online'}
                </Text>
                <Text style={[styles.toggleSub, !isOnline && styles.toggleSubOff]}>
                  {isOnline ? 'Users can see and call you now' : 'You won\'t receive any calls'}
                </Text>
              </View>
            </>
          )}
        </TouchableOpacity>

        {/* Stats */}
        <Text style={styles.sectionLabel}>Today's Stats</Text>
        <View style={styles.statsRow}>
          <StatCard
            icon="wallet"
            label="Available"
            value={`₹${todayEarnings.toFixed(0)}`}
            color={TEAL}
          />
          <StatCard
            icon="call"
            label="Total Calls"
            value={totalCalls}
            color={COLORS.blue}
          />
          <StatCard
            icon="time"
            label="Minutes"
            value={totalMins}
            color={COLORS.gold}
          />
        </View>

        {/* Rating card */}
        <View style={styles.ratingCard}>
          <Ionicons name="star" size={22} color="#FFB347" />
          <View style={{ flex: 1 }}>
            <Text style={styles.ratingCardTitle}>Your Rating</Text>
            <Text style={styles.ratingCardSub}>
              {(profile?.rating ?? 0) >= 4.5
                ? 'Excellent — you\'re in the top tier!'
                : 'Keep it up — ratings above 4.5 unlock top placements'}
            </Text>
          </View>
          <Text style={styles.ratingBig}>{(profile?.rating ?? 0).toFixed(1)}</Text>
        </View>

        {/* Tips */}
        <Text style={styles.sectionLabel}>Quick Tips</Text>
        {[
          { icon: 'time-outline', text: 'Best hours: 8–11 PM weekdays, 3–11 PM weekends' },
          { icon: 'flash-outline', text: 'Accept calls within 5s to keep your match priority high' },
          { icon: 'star-outline', text: 'Ask users for feedback — a 5-star review doubles your visibility' },
        ].map((tip, i) => (
          <View key={i} style={styles.tipRow}>
            <Ionicons name={tip.icon as any} size={18} color={TEAL} />
            <Text style={styles.tipText}>{tip.text}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Incoming Call Overlay */}
      <Modal visible={!!incomingCall} transparent animationType="slide">
        <View style={styles.callOverlay}>
          <View style={styles.callSheet}>
            <LinearGradient
              colors={['#1A0A2E', '#0D0E1C']}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.callPulse}>
              <Ionicons
                name={incomingCall?.callType === 'video' ? 'videocam' : 'call'}
                size={36}
                color="#fff"
              />
            </View>
            <Text style={styles.callIncoming}>Incoming {incomingCall?.callType === 'video' ? 'Video' : 'Audio'} Call</Text>
            <Text style={styles.callUser}>{incomingCall?.userName ?? 'User'}</Text>
            <View style={styles.countdown}>
              <Text style={styles.countdownText}>{countdown}s</Text>
            </View>
            <View style={styles.callActions}>
              <TouchableOpacity style={styles.rejectBtn} onPress={handleRejectCall}>
                <Ionicons name="call" size={28} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.acceptBtn} onPress={handleAcceptCall}>
                <Ionicons name="call" size={28} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text style={styles.autoRejectNote}>Auto-rejected if no response</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 20,
  },
  greeting: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600', marginBottom: 4 },
  name: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },
  ratingBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,179,71,0.15)', paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,179,71,0.3)',
  },
  ratingText: { color: '#FFB347', fontWeight: '800', fontSize: 15 },

  content: { paddingHorizontal: 16, paddingBottom: 40 },

  onlineToggle: {
    borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16,
    marginBottom: 28, overflow: 'hidden', borderWidth: 1.5, borderColor: COLORS.border,
    minHeight: 90,
  },
  onlineToggleActive: { borderColor: TEAL },
  toggleTitle: { fontSize: 17, fontWeight: '800', color: '#fff', marginBottom: 3 },
  toggleTitleOff: { color: COLORS.textSecondary },
  toggleSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
  toggleSubOff: { color: COLORS.textMuted },

  sectionLabel: {
    color: COLORS.textMuted, fontSize: 11, fontWeight: '700',
    letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 12,
  },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 28 },
  statCard: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: 16, padding: 14,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  statIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 3 },
  statLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },

  ratingCard: {
    backgroundColor: COLORS.surface, borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 28,
    borderWidth: 1, borderColor: 'rgba(255,179,71,0.2)',
  },
  ratingCardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 3 },
  ratingCardSub: { fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
  ratingBig: { fontSize: 30, fontWeight: '800', color: '#FFB347' },

  tipRow: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    backgroundColor: COLORS.surface, borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  tipText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19, flex: 1 },

  // Incoming call overlay
  callOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  callSheet: {
    borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingTop: 36,
    paddingBottom: 52, alignItems: 'center', overflow: 'hidden',
    borderTopWidth: 1, borderColor: COLORS.border,
  },
  callPulse: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    marginBottom: 20, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, shadowRadius: 24, elevation: 12,
  },
  callIncoming: { color: COLORS.textSecondary, fontSize: 14, marginBottom: 8 },
  callUser: { color: COLORS.textPrimary, fontSize: 26, fontWeight: '800', marginBottom: 16 },
  countdown: {
    backgroundColor: 'rgba(255,107,157,0.15)', borderRadius: 20, paddingHorizontal: 18,
    paddingVertical: 6, marginBottom: 40, borderWidth: 1, borderColor: 'rgba(255,107,157,0.3)',
  },
  countdownText: { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
  callActions: { flexDirection: 'row', gap: 48, marginBottom: 16 },
  rejectBtn: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: COLORS.red, alignItems: 'center', justifyContent: 'center',
  },
  acceptBtn: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center',
  },
  autoRejectNote: { color: COLORS.textMuted, fontSize: 12 },
});

export default HostDashboardScreen;
