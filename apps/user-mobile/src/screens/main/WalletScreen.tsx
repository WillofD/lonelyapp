import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  ActivityIndicator, RefreshControl, Alert, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { walletApi, Transaction } from '../../services/api/wallet.api';
import AddCreditsModal from '../../components/AddCreditsModal';
import { COLORS } from '../../constants/theme';

const TransactionItem = ({ item }: { item: Transaction }) => {
  const isCredit = item.type === 'deposit';
  const sign = isCredit ? '+' : '-';
  const color = isCredit ? COLORS.green : COLORS.red;
  const iconName = isCredit ? 'add-circle' as const : 'call' as const;
  const iconBg = isCredit ? 'rgba(0,212,106,0.12)' : 'rgba(255,77,77,0.12)';
  const iconColor = isCredit ? COLORS.green : COLORS.red;

  return (
    <View style={styles.txRow}>
      <View style={[styles.txIconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>
      <View style={styles.txMid}>
        <Text style={styles.txDesc} numberOfLines={1}>{item.description}</Text>
        <Text style={styles.txDate}>
          {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </Text>
      </View>
      <Text style={[styles.txAmount, { color }]}>{sign}₹{Math.abs(item.amount)}</Text>
    </View>
  );
};

const WalletScreen = () => {
  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddCredits, setShowAddCredits] = useState(false);

  const loadWallet = async () => {
    try {
      const [walletData, txData] = await Promise.all([
        walletApi.getBalance(),
        walletApi.getTransactions({ limit: 20 }),
      ]);
      setBalance(walletData.balance);
      setTransactions(txData.transactions);
    } catch {
      Alert.alert('Error', 'Could not load wallet');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadWallet(); }, []);

  const handlePaymentSuccess = (newBalance: number, amount: number) => {
    setBalance(newBalance);
    Alert.alert('✅ Credits Added!', `₹${amount} added to your wallet.\nNew balance: ₹${newBalance.toFixed(2)}`);
    loadWallet();
  };

  const handleDevAddCredits = async () => {
    try {
      const result = await walletApi.devAddCredits(1000);
      setBalance(result.newBalance);
      Alert.alert('✅ Test Credits Added', `₹${result.added} added!\nNew balance: ₹${result.newBalance.toFixed(2)}`);
      loadWallet();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not add test credits');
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
      <AddCreditsModal
        visible={showAddCredits}
        onClose={() => setShowAddCredits(false)}
        onSuccess={handlePaymentSuccess}
      />

      <FlatList
        data={transactions}
        keyExtractor={t => t.id}
        renderItem={({ item }) => <TransactionItem item={item} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); loadWallet(); }}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={styles.header}>
              <LinearGradient
                colors={['#130920', '#0D0E1C']}
                style={StyleSheet.absoluteFillObject}
              />
              <Text style={styles.headerTitle}>My Wallet</Text>
            </View>

            {/* Balance Card */}
            <View style={styles.balanceCardWrap}>
              <LinearGradient
                colors={['#FF8FA3', '#FF6B9D', '#B8367A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.balanceCard}
              >
                {/* Decorative circles */}
                <View style={styles.balanceCircle1} />
                <View style={styles.balanceCircle2} />

                <View style={styles.balanceIconRow}>
                  <View style={styles.balanceIconWrap}>
                    <Ionicons name="wallet" size={22} color="#fff" />
                  </View>
                  <Text style={styles.balanceLabel}>Available Balance</Text>
                </View>
                <Text style={styles.balanceAmount}>₹{(balance ?? 0).toFixed(2)}</Text>
                <Text style={styles.balanceHint}>₹1 first call · ₹10/5 min regular</Text>

                <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddCredits(true)} activeOpacity={0.85}>
                  <Ionicons name="add" size={18} color={COLORS.primary} />
                  <Text style={styles.addBtnText}>Add Credits</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>

            {/* Quick Add Row */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Quick Add</Text>
              <View style={styles.quickRow}>
                {[50, 100, 200, 500].map(amt => (
                  <TouchableOpacity
                    key={amt}
                    style={styles.quickChip}
                    onPress={() => setShowAddCredits(true)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.quickChipText}>+₹{amt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* DEV button */}
            <TouchableOpacity style={styles.devBtn} onPress={handleDevAddCredits}>
              <Ionicons name="flask-outline" size={14} color={COLORS.textMuted} />
              <Text style={styles.devBtnText}>Add ₹1000 Test Credits</Text>
            </TouchableOpacity>

            {/* Transactions header */}
            <View style={styles.txHeader}>
              <Text style={styles.sectionLabel}>Transactions</Text>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyTx}>
            <Ionicons name="receipt-outline" size={40} color={COLORS.textMuted} />
            <Text style={styles.emptyTxText}>No transactions yet</Text>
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

  balanceCardWrap: { padding: 16 },
  balanceCard: {
    borderRadius: 24, padding: 24, overflow: 'hidden',
  },
  balanceCircle1: {
    position: 'absolute', width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)', top: -60, right: -40,
  },
  balanceCircle2: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.06)', bottom: -30, left: -20,
  },
  balanceIconRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  balanceIconWrap: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  balanceLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 14, fontWeight: '600' },
  balanceAmount: { color: '#fff', fontSize: 46, fontWeight: '800', letterSpacing: -1.5, marginBottom: 6 },
  balanceHint: { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginBottom: 20 },
  addBtn: {
    backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 7,
    alignSelf: 'flex-start', paddingHorizontal: 20, paddingVertical: 11,
    borderRadius: 20,
  },
  addBtnText: { color: COLORS.primary, fontWeight: '800', fontSize: 14 },

  section: { paddingHorizontal: 16, marginBottom: 8 },
  sectionLabel: {
    color: COLORS.textMuted, fontSize: 11, fontWeight: '700',
    letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 12,
  },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickChip: {
    flex: 1, backgroundColor: COLORS.surface, paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.primary,
  },
  quickChipText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },

  devBtn: {
    marginHorizontal: 16, marginBottom: 8, paddingVertical: 11,
    borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', borderStyle: 'dashed',
    flexDirection: 'row', justifyContent: 'center', gap: 7,
  },
  devBtnText: { color: COLORS.textMuted, fontSize: 13, fontWeight: '500' },

  txHeader: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },

  txRow: {
    backgroundColor: COLORS.surface, borderRadius: 14, padding: 14,
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  txIconWrap: {
    width: 42, height: 42, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  txMid: { flex: 1 },
  txDesc: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  txDate: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  txAmount: { fontSize: 16, fontWeight: '800' },

  emptyTx: { alignItems: 'center', paddingTop: 40, gap: 12 },
  emptyTxText: { color: COLORS.textMuted, fontSize: 15 },
});

export default WalletScreen;
