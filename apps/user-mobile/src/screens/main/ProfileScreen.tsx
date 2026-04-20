import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import { clearUser } from '../../store/slices/userSlice';
import { clearWallet } from '../../store/slices/walletSlice';
import { authApi } from '../../services/api';

const PINK = '#FF6B9D';

const ProfileScreen = () => {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(s => s.auth);
  const user = useAppSelector(s => s.user.currentUser);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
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

  const rows = [
    { label: 'Phone', value: auth.phoneNumber ?? '—' },
    { label: 'Name', value: user?.name ?? 'Not set' },
    { label: 'First Call Bonus', value: user?.isFirstCall ? '✅ Available (₹1)' : '✗ Used' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(auth.phoneNumber ?? '?').slice(-2)}</Text>
        </View>
        <Text style={styles.userId}>ID: {auth.userId?.slice(0, 8)}...</Text>
      </View>

      <View style={styles.cards}>
        {rows.map(r => (
          <View key={r.label} style={styles.row}>
            <Text style={styles.rowLabel}>{r.label}</Text>
            <Text style={styles.rowValue}>{r.value}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 56,
    paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#1F2937' },
  avatarSection: { alignItems: 'center', paddingVertical: 28 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: PINK, alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  userId: { fontSize: 12, color: '#9CA3AF' },
  cards: { marginHorizontal: 16, gap: 2 },
  row: {
    backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: '#F9FAFB',
  },
  rowLabel: { fontSize: 14, color: '#6B7280' },
  rowValue: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  logoutBtn: {
    margin: 24, backgroundColor: '#FEE2E2', paddingVertical: 15,
    borderRadius: 12, alignItems: 'center',
  },
  logoutText: { color: '#EF4444', fontSize: 16, fontWeight: '700' },
});

export default ProfileScreen;
