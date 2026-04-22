import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  ActivityIndicator, RefreshControl, Alert, StatusBar, TextInput, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../../store/hooks';
import { hostApi, HostEarnings } from '../../services/api/host.api';
import { walletApi, Transaction } from '../../services/api/wallet.api';
import { COLORS } from '../../constants/theme';

const TEAL = COLORS.teal;
const TEAL_DARK = '#2A9B85';

const TxItem = ({ item }: { item: Transaction }) => {
  const isCredit = item.type === 'deposit' || item.type === 'earning';
  const color = isCredit ? COLORS.green : COLORS.red;
  const sign = isCredit ? '+' : '-';
  return (
    <View style={styles.txRow}>
      <View style={[styles.txIcon, { backgroundColor: (isCredit ? COLORS.green : COLORS.red) + '22' }]}>
        <Ionicons name={isCredit ? 'call' : 'arrow-up'} size={18} color={color} />
      </View>
      <View style={styles.txMid}>
        <Text style={styles.txDesc} numberOfLines={1}>{item.description}</Text>
        <Text style={styles.txDate}>
          {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </Text>
      </View>
      <Text style={[styles.txAmount, { color }]}>{sign}₹{Math.abs(item.amount)}</Text>
    </View>
  );
};

const HostWalletScreen = () => {
  const profile = useAppSelector(s => s.host.profile);
  const [earnings, setEarnings] = useState<HostEarnings | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  const load = async () => {
    try {
      const [e, txData] = await Promise.all([
        hostApi.getEarnings(),
        walletApi.getTransactions({ limit: 30 }),
      ]);
      setEarnings(e);
      setTransactions(txData.transactions);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleWithdraw = async () => {
    const amount = parseInt(withdrawAmount, 10);
    if (!amount || amount < 500) {
      Alert.alert('Minimum Withdrawal', 'Minimum withdrawal amount is ₹500');
      return;
    }
    if (amount > (earnings?.availableBalance ?? 0)) {
      Alert.alert('Insufficient Balance', 'Withdrawal amount exceeds available balance');
      return;
    }
    setWithdrawLoading(true);
    try {
      // In production: call POST /agents/me/payout-request
      await new Promise(r => setTimeout(r, 1000));
      Alert.alert('Request Submitted!', `₹${amount} withdrawal request submitted.\nExpected in 1–3 working days.`);
      setShowWithdraw(false);
      setWithdrawAmount('');
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not submit withdrawal');
    } finally {
      setWithdrawLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={TEAL} />
      </View>
    );
  }

  const available = earnings?.availableBalance ?? 0;
  const pending = earnings?.pendingBalance ?? 0;
  const total = earnings?.totalEarned ?? 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071A14" />

      <Modal visible={showWithdraw} transparent animationType="slide" onRequestClose={() => setShowWithdraw(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>Withdraw Earnings</Text>
            <Text style={styles.modalSub}>Minimum ₹500 · UPI payout in 1–3 days</Text>
            <Text style={styles.modalLabel}>UPI ID</Text>
            <View style={styles.upiRow}>
              <Ionicons name="phone-portrait" size={18} color={COLORS.textMuted} />
              <Text style={styles.upiId}>{profile?.upiId ?? 'Not set — update in Profile'}</Text>
            </View>
            <Text style={styles.modalLabel}>Amount (₹)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter amount"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              value={withdrawAmount}
              onChangeText={setWithdrawAmount}
            />
            <Text style={styles.availableNote}>Available: ₹{available.toFixed(2)}</Text>
            <TouchableOpacity
              style={[styles.withdrawBtn, withdrawLoading && { opacity: 0.6 }]}
              onPress={handleWithdraw}
              disabled={withdrawLoading}
            >
              {withdrawLoading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.withdrawBtnText}>Request Withdrawal</Text>
              }
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowWithdraw(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <FlatList
        data={transactions}
        keyExtractor={t => t.id}
        renderItem={({ item }) => <TxItem item={item} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={TEAL} colors={[TEAL]} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={styles.header}>
              <LinearGradient colors={['#071A14', '#0D0E1C']} style={StyleSheet.absoluteFillObject} />
              <Text style={styles.headerTitle}>Host Wallet</Text>
            </View>

            {/* Earnings Card */}
            <View style={styles.cardWrap}>
              <LinearGradient colors={['#43C6AC', '#2A9B85', '#1A6B5A']} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <View style={styles.cardCircle1} />
                <View style={styles.cardCircle2} />
                <Text style={styles.cardLabel}>Available to Withdraw</Text>
                <Text style={styles.cardAmount}>₹{available.toFixed(2)}</Text>
                <View style={styles.cardRow}>
                  <View>
                    <Text style={styles.cardSubLabel}>Pending</Text>
                    <Text style={styles.cardSubVal}>₹{pending.toFixed(2)}</Text>
                  </View>
                  <View style={styles.cardDivV} />
                  <View>
                    <Text style={styles.cardSubLabel}>Total Earned</Text>
                    <Text style={styles.cardSubVal}>₹{total.toFixed(2)}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.withdrawCardBtn}
                  onPress={() => setShowWithdraw(true)}
                  activeOpacity={0.85}
                >
                  <Ionicons name="arrow-up" size={16} color={TEAL} />
                  <Text style={styles.withdrawCardBtnText}>Withdraw</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>

            {/* Payout info */}
            <View style={styles.payoutInfo}>
              <Ionicons name="information-circle-outline" size={16} color={COLORS.textMuted} />
              <Text style={styles.payoutInfoText}>
                Payouts every 3 days · Min ₹500 · UPI-first · 7-day fraud reserve on first payout
              </Text>
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Ionicons name="call" size={18} color={COLORS.blue} />
                <Text style={styles.statVal}>{earnings?.totalCalls ?? 0}</Text>
                <Text style={styles.statLbl}>Total Calls</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="time" size={18} color={COLORS.gold} />
                <Text style={styles.statVal}>{earnings?.totalMinutes ?? 0}</Text>
                <Text style={styles.statLbl}>Minutes</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="trending-up" size={18} color={TEAL} />
                <Text style={styles.statVal}>
                  {earnings?.totalMinutes ? `₹${(total / (earnings.totalMinutes / 60)).toFixed(0)}/hr` : '—'}
                </Text>
                <Text style={styles.statLbl}>Avg/Hour</Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>Recent Transactions</Text>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={40} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No earnings yet — go online to start!</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  listContent: { paddingBottom: 40 },

  header: {
    paddingTop: 52, paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, overflow: 'hidden',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },

  cardWrap: { padding: 16 },
  card: {
    borderRadius: 24, padding: 24, overflow: 'hidden',
  },
  cardCircle1: {
    position: 'absolute', width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)', top: -60, right: -40,
  },
  cardCircle2: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.05)', bottom: -20, left: -20,
  },
  cardLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  cardAmount: { color: '#fff', fontSize: 44, fontWeight: '800', letterSpacing: -1.5, marginBottom: 16 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 24, marginBottom: 20 },
  cardDivV: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.25)' },
  cardSubLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginBottom: 3 },
  cardSubVal: { color: '#fff', fontSize: 16, fontWeight: '700' },
  withdrawCardBtn: {
    backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 7,
    alignSelf: 'flex-start', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20,
  },
  withdrawCardBtnText: { color: TEAL, fontWeight: '800', fontSize: 14 },

  payoutInfo: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 20, alignItems: 'flex-start',
  },
  payoutInfoText: { color: COLORS.textMuted, fontSize: 12, lineHeight: 18, flex: 1 },

  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 24 },
  statCard: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: 14, padding: 14,
    alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.border,
  },
  statVal: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  statLbl: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },

  sectionLabel: {
    color: COLORS.textMuted, fontSize: 11, fontWeight: '700',
    letterSpacing: 1.4, textTransform: 'uppercase', paddingHorizontal: 16, marginBottom: 10,
  },

  txRow: {
    backgroundColor: COLORS.surface, borderRadius: 14, padding: 14,
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  txIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  txMid: { flex: 1 },
  txDesc: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  txDate: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: '800' },

  empty: { alignItems: 'center', paddingTop: 48, gap: 12 },
  emptyText: { color: COLORS.textMuted, fontSize: 14, textAlign: 'center' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#111520', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 48, borderTopWidth: 1, borderColor: COLORS.border,
  },
  handle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 6 },
  modalSub: { fontSize: 13, color: COLORS.textMuted, marginBottom: 24 },
  modalLabel: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 },
  upiRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.surface, borderRadius: 12, padding: 14, marginBottom: 20,
    borderWidth: 1, borderColor: COLORS.border,
  },
  upiId: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '600' },
  modalInput: {
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 18, color: COLORS.textPrimary, marginBottom: 8,
  },
  availableNote: { color: COLORS.textMuted, fontSize: 12, marginBottom: 20 },
  withdrawBtn: {
    backgroundColor: TEAL, borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginBottom: 14,
  },
  withdrawBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  cancelText: { color: COLORS.textMuted, textAlign: 'center', fontSize: 15, paddingVertical: 8 },
});

export default HostWalletScreen;
