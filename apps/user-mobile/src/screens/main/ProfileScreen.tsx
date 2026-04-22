import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, StatusBar, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import { clearUser } from '../../store/slices/userSlice';
import { clearWallet } from '../../store/slices/walletSlice';
import { authApi } from '../../services/api';
import { COLORS, getPortraitPalette } from '../../constants/theme';
import { LANGUAGE_LABELS } from '../auth/LanguageSelectionScreen';
import { RootStackParamList } from '../../navigation/RootNavigator';

const ProfileScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const auth = useAppSelector(s => s.auth);
  const user = useAppSelector(s => s.user.currentUser);

  const palette = getPortraitPalette(auth.phoneNumber ?? 'U');
  const avatarInitial = (auth.phoneNumber ?? '?').slice(-2);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: async () => {
          await authApi.logout();
          dispatch(logout());
          dispatch(clearUser());
          dispatch(clearWallet());
        },
      },
    ]);
  };

  const infoRows = [
    { icon: 'call-outline' as const, label: 'Phone', value: auth.phoneNumber ?? '—' },
    { icon: 'person-outline' as const, label: 'Name', value: user?.name ?? 'Not set' },
    {
      icon: 'gift-outline' as const,
      label: 'First Call Bonus',
      value: user?.isFirstCall ? '✅ Available (₹1)' : '✗ Used',
    },
  ];

  const currentLangLabel = LANGUAGE_LABELS[user?.language ?? 'en'] ?? 'English';

  const settingsRows: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string; onPress?: () => void }[] = [
    {
      icon: 'language-outline',
      label: 'Language',
      value: currentLangLabel,
      onPress: () => navigation.navigate('LanguageSettings'),
    },
    { icon: 'notifications-outline', label: 'Notifications', value: 'On' },
    { icon: 'lock-closed-outline', label: 'Privacy', value: '' },
    { icon: 'help-circle-outline', label: 'Help & Support', value: '' },
    { icon: 'information-circle-outline', label: 'About', value: 'v1.0.0' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#130920" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <LinearGradient
            colors={['#130920', '#0D0E1C']}
            style={StyleSheet.absoluteFillObject}
          />
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Avatar section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <LinearGradient
              colors={palette.colors}
              style={styles.avatar}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.avatarText}>{avatarInitial}</Text>
            </LinearGradient>
          </View>
          <Text style={styles.userId}>ID: {auth.userId?.slice(0, 12)}...</Text>
          <View style={styles.memberBadge}>
            <Ionicons name="star" size={11} color={COLORS.gold} />
            <Text style={styles.memberBadgeText}>Member</Text>
          </View>
        </View>

        {/* Account Info */}
        <View style={styles.cardSection}>
          <Text style={styles.sectionLabel}>Account Info</Text>
          <View style={styles.card}>
            {infoRows.map((row, idx) => (
              <View key={row.label} style={[styles.cardRow, idx < infoRows.length - 1 && styles.cardRowBorder]}>
                <View style={styles.cardRowLeft}>
                  <View style={styles.rowIconWrap}>
                    <Ionicons name={row.icon} size={16} color={COLORS.primary} />
                  </View>
                  <Text style={styles.rowLabel}>{row.label}</Text>
                </View>
                <Text style={styles.rowValue}>{row.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Settings */}
        <View style={styles.cardSection}>
          <Text style={styles.sectionLabel}>Settings</Text>
          <View style={styles.card}>
            {settingsRows.map((row, idx) => (
              <TouchableOpacity
                key={row.label}
                style={[styles.cardRow, idx < settingsRows.length - 1 && styles.cardRowBorder]}
                activeOpacity={row.onPress ? 0.7 : 1}
                onPress={row.onPress}
              >
                <View style={styles.cardRowLeft}>
                  <View style={styles.rowIconWrap}>
                    <Ionicons name={row.icon} size={16} color={COLORS.textSecondary} />
                  </View>
                  <Text style={styles.rowLabel}>{row.label}</Text>
                </View>
                <View style={styles.rowRight}>
                  {row.value ? <Text style={styles.rowValue}>{row.value}</Text> : null}
                  <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Logout */}
        <View style={styles.logoutSection}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.red} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingBottom: 32 },

  header: {
    paddingTop: 52, paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, overflow: 'hidden',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },

  avatarSection: { alignItems: 'center', paddingVertical: 32 },
  avatarRing: {
    padding: 3, borderRadius: 46,
    borderWidth: 2, borderColor: COLORS.primary,
    marginBottom: 12,
  },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
  userId: { fontSize: 12, color: COLORS.textMuted, marginBottom: 10 },
  memberBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,179,71,0.12)', paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,179,71,0.25)',
  },
  memberBadgeText: { color: COLORS.gold, fontSize: 12, fontWeight: '700' },

  cardSection: { paddingHorizontal: 16, marginBottom: 12 },
  sectionLabel: {
    color: COLORS.textMuted, fontSize: 11, fontWeight: '700',
    letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 10,
  },
  card: {
    backgroundColor: COLORS.surface, borderRadius: 18,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  cardRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 15,
  },
  cardRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  cardRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowIconWrap: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: COLORS.surface2, alignItems: 'center', justifyContent: 'center',
  },
  rowLabel: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowValue: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },

  logoutSection: { paddingHorizontal: 16, marginTop: 8 },
  logoutBtn: {
    backgroundColor: 'rgba(255,77,77,0.1)', paddingVertical: 16,
    borderRadius: 18, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,77,77,0.25)',
    flexDirection: 'row', justifyContent: 'center', gap: 10,
  },
  logoutText: { color: COLORS.red, fontSize: 16, fontWeight: '700' },
});

export default ProfileScreen;
