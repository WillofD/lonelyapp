import React, { useState } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, KeyboardAvoidingView,
  Platform, ScrollView,
} from 'react-native';
import RazorpayCheckout from 'react-native-razorpay';
import { walletApi } from '../services/api/wallet.api';

const PINK = '#FF6B9D';
const PRESETS = [50, 100, 200, 500];

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess: (newBalance: number, amount: number) => void;
}

const AddCreditsModal = ({ visible, onClose, onSuccess }: Props) => {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(100);
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const getAmount = () => {
    if (customAmount) return parseInt(customAmount, 10);
    return selectedAmount;
  };

  const handlePay = async () => {
    const amount = getAmount();
    if (!amount || amount < 10) {
      Alert.alert('Invalid Amount', 'Minimum add amount is ₹10');
      return;
    }
    if (amount > 10000) {
      Alert.alert('Invalid Amount', 'Maximum add amount is ₹10,000');
      return;
    }

    setLoading(true);
    try {
      const order = await walletApi.createOrder(amount);

      const options = {
        description: `Add ₹${amount} to LonelyApp Wallet`,
        image: '',
        currency: order.currency,
        key: order.key,
        amount: amount * 100, // paise
        name: 'LonelyApp',
        order_id: order.orderId,
        prefill: { contact: '', email: '' },
        theme: { color: PINK },
      };

      const paymentData = await RazorpayCheckout.open(options);

      // Verify with backend
      const result = await walletApi.verifyPayment(
        paymentData.razorpay_order_id,
        paymentData.razorpay_payment_id,
        paymentData.razorpay_signature,
      );

      if (result.success) {
        onSuccess(result.newBalance, amount);
        onClose();
        setCustomAmount('');
        setSelectedAmount(100);
      }
    } catch (err: any) {
      // Razorpay cancelled by user — code 0
      if (err?.code !== 0) {
        Alert.alert('Payment Failed', err?.description || 'Payment could not be completed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <Text style={styles.title}>Add Credits</Text>
          <Text style={styles.subtitle}>Choose amount to add to your wallet</Text>

          {/* Preset amounts */}
          <View style={styles.presetRow}>
            {PRESETS.map(amt => (
              <TouchableOpacity
                key={amt}
                style={[styles.presetBtn, selectedAmount === amt && !customAmount && styles.presetBtnActive]}
                onPress={() => { setSelectedAmount(amt); setCustomAmount(''); }}
              >
                <Text style={[styles.presetText, selectedAmount === amt && !customAmount && styles.presetTextActive]}>
                  ₹{amt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Custom amount */}
          <View style={styles.customRow}>
            <Text style={styles.customLabel}>Custom:</Text>
            <TextInput
              style={styles.customInput}
              placeholder="Enter amount"
              placeholderTextColor="#9CA3AF"
              keyboardType="number-pad"
              value={customAmount}
              onChangeText={v => { setCustomAmount(v); setSelectedAmount(null); }}
              maxLength={5}
            />
          </View>

          {/* Summary */}
          <View style={styles.summary}>
            <Text style={styles.summaryLabel}>You will add</Text>
            <Text style={styles.summaryAmount}>₹{getAmount() || 0}</Text>
          </View>

          {/* Pay button */}
          <TouchableOpacity style={styles.payBtn} onPress={handlePay} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.payBtnText}>Pay with Razorpay</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={loading}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

          <Text style={styles.secureNote}>🔒 Secured by Razorpay · UPI · Cards · Net Banking</Text>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 40,
  },
  handle: {
    width: 40, height: 4, backgroundColor: '#E5E7EB',
    borderRadius: 2, alignSelf: 'center', marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1F2937', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: 4, marginBottom: 24 },

  presetRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  presetBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    borderWidth: 2, borderColor: '#E5E7EB',
    alignItems: 'center', backgroundColor: '#F9FAFB',
  },
  presetBtnActive: { borderColor: PINK, backgroundColor: '#FFF0F5' },
  presetText: { fontSize: 16, fontWeight: '700', color: '#6B7280' },
  presetTextActive: { color: PINK },

  customRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 14, marginBottom: 20,
  },
  customLabel: { fontSize: 15, color: '#6B7280', marginRight: 8 },
  customInput: { flex: 1, fontSize: 18, fontWeight: '600', color: '#1F2937', paddingVertical: 14 },

  summary: {
    backgroundColor: '#F9FAFB', borderRadius: 12, padding: 16,
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 20,
  },
  summaryLabel: { fontSize: 15, color: '#6B7280' },
  summaryAmount: { fontSize: 24, fontWeight: 'bold', color: '#1F2937' },

  payBtn: {
    backgroundColor: PINK, borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', marginBottom: 12,
    shadowColor: PINK, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  payBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  cancelBtn: { alignItems: 'center', paddingVertical: 10, marginBottom: 8 },
  cancelText: { color: '#6B7280', fontSize: 15 },

  secureNote: { textAlign: 'center', color: '#9CA3AF', fontSize: 12 },
});

export default AddCreditsModal;
