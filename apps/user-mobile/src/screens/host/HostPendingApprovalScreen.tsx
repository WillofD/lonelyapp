import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setHostProfile } from '../../store/slices/hostSlice';
import { hostApi } from '../../services/api/host.api';
import { HostStackParamList } from '../../navigation/HostNavigator';
import { COLORS } from '../../constants/theme';

type Nav = StackNavigationProp<HostStackParamList, 'HostPendingApproval'>;
const TEAL = COLORS.teal;

const STEPS = [
  { icon: 'person-circle', label: 'Profile Created', done: true },
  { icon: 'book', label: 'Training Completed', done: true },
  { icon: 'shield-checkmark', label: 'KYC Under Review', done: false, active: true },
  { icon: 'checkmark-circle', label: 'Account Approved', done: false },
];

const HostPendingApprovalScreen = () => {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(s => s.host.profile);
  const [checking, setChecking] = useState(false);

  const checkStatus = async () => {
    setChecking(true);
    try {
      const updated = await hostApi.getProfile();
      dispatch(setHostProfile(updated as any));
      if (updated.approvalStatus === 'approved') {
        navigation.reset({ index: 0, routes: [{ name: 'HostTabs' }] });
      }
    } catch {
      // Ignore
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient colors={['#071A14', COLORS.bg]} style={StyleSheet.absoluteFillObject} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Icon */}
        <LinearGradient colors={[TEAL, '#2A9B85']} style={styles.iconGrad}>
          <Ionicons name="time" size={44} color="#fff" />
        </LinearGradient>

        <Text style={styles.title}>Your Application is Under Review</Text>
        <Text style={styles.sub}>
          Our team reviews all applications within 24 hours. You'll receive a notification once approved.
        </Text>

        {/* Status steps */}
        <View style={styles.stepsCard}>
          {STEPS.map((step, i) => (
            <View key={i} style={[styles.stepRow, i < STEPS.length - 1 && styles.stepRowBorder]}>
              <View style={[
                styles.stepDot,
                step.done && styles.stepDotDone,
                step.active && styles.stepDotActive,
              ]}>
                <Ionicons
                  name={step.done ? 'checkmark' : step.active ? 'time' : 'ellipse-outline'}
                  size={step.done || step.active ? 16 : 10}
                  color={step.done || step.active ? '#fff' : COLORS.textMuted}
                />
              </View>
              <Text style={[
                styles.stepLabel,
                step.done && styles.stepLabelDone,
                step.active && styles.stepLabelActive,
              ]}>
                {step.label}
              </Text>
              {step.active && (
                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingBadgeText}>In Progress</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* What to expect */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>What happens next?</Text>
          {[
            'Our team verifies your ID documents and selfie.',
            'We review your profile for completeness.',
            'Once approved, your account goes live within minutes.',
            'You\'ll get a push notification when approved.',
          ].map((item, i) => (
            <View key={i} style={styles.infoItem}>
              <View style={styles.infoDot} />
              <Text style={styles.infoText}>{item}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.checkBtn}
          onPress={checkStatus}
          disabled={checking}
          activeOpacity={0.8}
        >
          {checking ? (
            <ActivityIndicator color={TEAL} size="small" />
          ) : (
            <>
              <Ionicons name="refresh" size={18} color={TEAL} />
              <Text style={styles.checkBtnText}>Check Status</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.contactNote}>
          Questions? Email us at support@lonelyapp.in
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 24, paddingTop: 80, paddingBottom: 60, alignItems: 'center' },
  iconGrad: {
    width: 100, height: 100, borderRadius: 30,
    alignItems: 'center', justifyContent: 'center', marginBottom: 28,
    shadowColor: TEAL, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 20, elevation: 10,
  },
  title: {
    fontSize: 26, fontWeight: '800', color: COLORS.textPrimary,
    textAlign: 'center', letterSpacing: -0.5, marginBottom: 14,
  },
  sub: {
    fontSize: 15, color: COLORS.textSecondary, textAlign: 'center',
    lineHeight: 22, marginBottom: 36,
  },

  stepsCard: {
    backgroundColor: COLORS.surface, borderRadius: 20, width: '100%',
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 24,
  },
  stepRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 16,
  },
  stepRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  stepDot: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.surface2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  stepDotDone: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  stepDotActive: { backgroundColor: TEAL, borderColor: TEAL },
  stepLabel: { flex: 1, fontSize: 14, color: COLORS.textMuted, fontWeight: '600' },
  stepLabelDone: { color: COLORS.textPrimary },
  stepLabelActive: { color: TEAL },
  pendingBadge: {
    backgroundColor: 'rgba(67,198,172,0.15)', borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1,
    borderColor: 'rgba(67,198,172,0.3)',
  },
  pendingBadgeText: { color: TEAL, fontSize: 11, fontWeight: '700' },

  infoBox: {
    backgroundColor: COLORS.surface, borderRadius: 16, padding: 18,
    width: '100%', marginBottom: 24, borderWidth: 1, borderColor: COLORS.border, gap: 12,
  },
  infoTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  infoItem: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  infoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: TEAL, marginTop: 7 },
  infoText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19, flex: 1 },

  checkBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1.5, borderColor: TEAL, borderRadius: 14,
    paddingHorizontal: 24, paddingVertical: 13, marginBottom: 20,
  },
  checkBtnText: { color: TEAL, fontWeight: '700', fontSize: 15 },
  contactNote: { color: COLORS.textMuted, fontSize: 13, textAlign: 'center' },
});

export default HostPendingApprovalScreen;
