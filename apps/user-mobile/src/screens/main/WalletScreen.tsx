import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  ActivityIndicator, RefreshControl, Alert,
} from 'react-native';
import { walletApi, Transaction } from '../../services/api/wallet.api';
import AddCreditsModal from '../../components/AddCreditsModal';

const PINK = '#FF6B9D';

const TransactionItem = ({ item }: { item: Transaction }) => {
  const isCredit = item.type === 'deposit';
  const sign = isCredit ? '+' : '-';
  const color = isCredit ? '#10B981' : '#EF4444';

  return (
    <View style={styles.txRow}>
      <View style={styles.txIcon}>
        <Text style={styles.txIconText}>{isCredit ? '💰' : '📞'}</Text>
      </View>
      <View style={styles.txMid}>
        <Text style={styles.txDesc} numberOfLines={1}>{item.description}</Text>
        <Text style={styles.txDate}>{new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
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
        <ActivityIndicator size="large" color={PINK} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AddCreditsModal
        visible={showAddCredits}
        onClose={() => setShowAddCredits(false)}
        onSuccess={handlePaymentSuccess}
      />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Wallet</Text>
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceAmount}>₹{(balance ?? 0).toFixed(2)}</Text>
        <Text style={styles.balanceHint}>₹1 first call · ₹10/5 min regular</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddCredits(true)}>
          <Text style={styles.addBtnText}>+ Add Credits</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.addSection}>
        <Text style={styles.sectionTitle}>Quick Add</Text>
        <View style={styles.amountRow}>
          {[50, 100, 200, 500].map(amt => (
            <TouchableOpacity
              key={amt}
              style={styles.amountChip}
              onPress={() => setShowAddCredits(true)}
            >
              <Text style={styles.amountChipText}>+₹{amt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* DEV ONLY test button */}
      <TouchableOpacity style={styles.devBtn} onPress={handleDevAddCredits}>
        <Text style={styles.devBtnText}>🧪 Add ₹1000 Test Credits</Text>
      </TouchableOpacity>

      <View style={styles.txSection}>
        <Text style={styles.sectionTitle}>Transactions</Text>
        <FlatList
          data={transactions}
          keyExtractor={t => t.id}
          renderItem={({ item }) => <TransactionItem item={item} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadWallet(); }} tintColor={PINK} />}
          ListEmptyComponent={
            <View style={styles.emptyTx}>
              <Text style={styles.emptyTxText}>No transactions yet</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 56,
    paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#1F2937' },
  balanceCard: {
    margin: 16, backgroundColor: PINK, borderRadius: 20,
    padding: 24, alignItems: 'center',
    shadowColor: PINK, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 6 },
  balanceAmount: { color: '#fff', fontSize: 42, fontWeight: 'bold', marginBottom: 6 },
  balanceHint: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 16 },
  addBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 24,
    paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.6)',
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  addSection: { paddingHorizontal: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 12 },
  amountRow: { flexDirection: 'row', gap: 10 },
  amountChip: {
    flex: 1, backgroundColor: '#fff', paddingVertical: 14, borderRadius: 12,
    alignItems: 'center', borderWidth: 2, borderColor: PINK,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  amountChipText: { color: PINK, fontWeight: '700', fontSize: 15 },
  txSection: { flex: 1, paddingHorizontal: 16 },
  txRow: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14,
    flexDirection: 'row', alignItems: 'center', marginBottom: 8,
  },
  txIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  txIconText: { fontSize: 18 },
  txMid: { flex: 1 },
  txDesc: { fontSize: 14, fontWeight: '500', color: '#1F2937' },
  txDate: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  txAmount: { fontSize: 16, fontWeight: '700' },
  emptyTx: { alignItems: 'center', paddingTop: 32 },
  emptyTxText: { color: '#9CA3AF', fontSize: 15 },
  devBtn: {
    marginHorizontal: 16, marginBottom: 12, paddingVertical: 10,
    borderRadius: 10, borderWidth: 1.5, borderColor: '#D1D5DB',
    alignItems: 'center', borderStyle: 'dashed',
  },
  devBtnText: { color: '#6B7280', fontSize: 13, fontWeight: '500' },
});

export default WalletScreen;
