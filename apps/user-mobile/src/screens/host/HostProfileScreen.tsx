import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, Alert, Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearHost } from '../../store/slices/hostSlice';
import { logout } from '../../store/slices/authSlice';
import { clearUser } from '../../store/slices/userSlice';
import * as SecureStore from 'expo-secure-store';
import { HostStackParamList } from '../../navigation/HostNavigator';
import { COLORS } from '../../constants/theme';

type Nav = StackNavigationProp<HostStackParamList>;
const TEAL = COLORS.teal;

const ProfileRow = ({ icon, label, value, onPress, showArrow = true }: any) => (
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
    <View style={styles.rowIcon}>
      <Ionicons name={icon} size={18} color={TEAL} />
    </View>
    <View style={styles.rowMid}>
      <Text style={styles.rowLabel}>{label}</Text>
      {value ? <Text style={styles.rowValue} numberOfLines={1}>{value}</Text> : null}
    </View>
    {showArrow && onPress && <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />}
  </TouchableOpacity>
);

const HostProfileScreen = () => {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(s => s.host.profile);

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await SecureStore.deleteItemAsync('accessToken');
          await SecureStore.deleteItemAsync('refreshToken');
          dispatch(clearHost());
          dispatch(clearUser());
          dispatch(logout());
        },
      },
    ]);
  };

  const kycColor = {
    not_submitted: COLORS.textMuted,
    pending: COLORS.gold,
    approved: COLORS.green,
    rejected: COLORS.red,
  }[profile?.kycStatus ?? 'not_submitted'];

  const kycLabel = {
    not_submitted: 'Not Submitted',
    pending: 'Under Review',
    approved: 'Verified',
    rejected: 'Rejected',
  }[profile?.kycStatus ?? 'not_submitted'];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient colors={['#071A14', COLORS.bg]} style={StyleSheet.absoluteFillObject} />

      {/* Header */}
      <View style={styles.header}>
        <LinearGradient colors={['#071A14', '#0D0E1C']} style={StyleSheet.absoluteFillObject} />
        <Text style={styles.headerTitle}>Host Profile</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <LinearGradient colors={[TEAL, '#2A9B85']} style={styles.avatar}>
            <Text style={styles.avatarInitial}>
              {(profile?.name ?? 'H').charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>
          <Text style={styles.profileName}>{profile?.name ?? 'Host'}</Text>
          <Text style={styles.profilePhone}>{profile?.phone ?? ''}</Text>

          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: kycColor + '22', borderColor: kycColor + '44' }]}>
              <Ionicons name="shield-checkmark" size={12} color={kycColor} />
              <Text style={[styles.badgeText, { color: kycColor }]}>KYC {kycLabel}</Text>
            </View>
            <View style={styles.badge}>
              <Ionicons name="star" size={12} color="#FFB347" />
              <Text style={[styles.badgeText, { color: '#FFB347' }]}>{(profile?.rating ?? 0).toFixed(1)}</Text>
            </View>
          </View>
        </View>

        {/* Account */}
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.card}>
          <ProfileRow
            icon="person"
            label="Full Name"
            value={profile?.name}
            onPress={() => Alert.alert('Edit Profile', 'Profile editing coming soon')}
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="language"
            label="Languages"
            value={profile?.languages?.join(', ')}
            onPress={() => {}}
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="document-text"
            label="Bio"
            value={profile?.bio ? profile.bio.slice(0, 60) + '…' : 'Not set'}
            onPress={() => Alert.alert('Edit Bio', 'Bio editing coming soon')}
          />
        </View>

        {/* Availability */}
        <Text style={styles.sectionLabel}>Schedule</Text>
        <View style={styles.card}>
          <ProfileRow
            icon="calendar"
            label="Availability Schedule"
            value="Set your preferred hours"
            onPress={() => navigation.navigate('HostAvailability')}
          />
        </View>

        {/* Payout */}
        <Text style={styles.sectionLabel}>Payouts</Text>
        <View style={styles.card}>
          <ProfileRow
            icon="phone-portrait"
            label="UPI ID"
            value={profile?.upiId ?? 'Not set'}
            onPress={() => Alert.alert('Update UPI', 'UPI editing coming soon')}
          />
        </View>

        {/* Support */}
        <Text style={styles.sectionLabel}>Support</Text>
        <View style={styles.card}>
          <ProfileRow
            icon="help-circle"
            label="Help & FAQ"
            onPress={() => Alert.alert('Help', 'support@lonelyapp.in')}
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="document"
            label="Terms & Policy"
            onPress={() => {}}
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="flag"
            label="Report an Issue"
            onPress={() => Alert.alert('Report', 'Email support@lonelyapp.in with your issue.')}
          />
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out" size={20} color={COLORS.red} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>LonelyApp Host v1.0</Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingTop: 52, paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, overflow: 'hidden',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },

  content: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 60 },

  avatarSection: { alignItems: 'center', marginBottom: 32 },
  avatar: {
    width: 90, height: 90, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  avatarInitial: { fontSize: 40, fontWeight: '800', color: '#fff' },
  profileName: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  profilePhone: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 14 },
  badgeRow: { flexDirection: 'row', gap: 10 },
  badge: {
    flexDirection: 'row', gap: 5, alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12,
    backgroundColor: 'rgba(255,179,71,0.1)', borderWidth: 1, borderColor: 'rgba(255,179,71,0.25)',
  },
  badgeText: { fontSize: 12, fontWeight: '700' },

  sectionLabel: {
    color: COLORS.textMuted, fontSize: 11, fontWeight: '700',
    letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 10, marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.surface, borderRadius: 16, marginBottom: 20,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  row: {
    flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12,
  },
  rowIcon: {
    width: 36, height: 36, borderRadius: 11,
    backgroundColor: 'rgba(67,198,172,0.12)', alignItems: 'center', justifyContent: 'center',
  },
  rowMid: { flex: 1 },
  rowLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  rowValue: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.border, marginLeft: 64 },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(255,77,77,0.08)', borderRadius: 14, padding: 16,
    marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,77,77,0.2)',
    justifyContent: 'center',
  },
  logoutText: { color: COLORS.red, fontWeight: '700', fontSize: 16 },
  version: { color: COLORS.textMuted, fontSize: 12, textAlign: 'center' },
});

export default HostProfileScreen;
