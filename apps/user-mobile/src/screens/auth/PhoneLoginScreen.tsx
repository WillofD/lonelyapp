import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { authApi } from '../../services/api';

type Nav = StackNavigationProp<AuthStackParamList, 'PhoneLogin'>;

const PhoneLoginScreen = () => {
  const navigation = useNavigation<Nav>();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (phone.length !== 10) {
      Alert.alert('Invalid Number', 'Enter a valid 10-digit phone number');
      return;
    }

    setLoading(true);
    try {
      const fullPhone = `+91${phone}`;
      const res = await authApi.sendOTP(fullPhone);

      // In dev/mock mode the OTP is returned in the response
      const hint = res.otp ? `\n\n(Dev mode OTP: ${res.otp})` : '';
      Alert.alert('OTP Sent', `Code sent to ${fullPhone}${hint}`, [
        { text: 'OK', onPress: () => navigation.navigate('OTPVerification', { phoneNumber: fullPhone }) },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter Your{'\n'}Phone Number</Text>
      <Text style={styles.subtitle}>We'll send you a verification code</Text>

      <View style={styles.row}>
        <View style={styles.countryCode}>
          <Text style={styles.countryCodeText}>🇮🇳  +91</Text>
        </View>
        <TextInput
          style={styles.input}
          placeholder="10-digit number"
          keyboardType="phone-pad"
          maxLength={10}
          value={phone}
          onChangeText={setPhone}
          editable={!loading}
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <TouchableOpacity
        style={[styles.button, (loading || phone.length !== 10) && styles.buttonDisabled]}
        onPress={handleSendOTP}
        disabled={loading || phone.length !== 10}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>Send OTP</Text>
        }
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24, paddingTop: 80 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#1F2937', marginBottom: 8, lineHeight: 40 },
  subtitle: { fontSize: 16, color: '#6B7280', marginBottom: 40 },
  row: { flexDirection: 'row', marginBottom: 24, gap: 12 },
  countryCode: {
    backgroundColor: '#F3F4F6', paddingHorizontal: 14, paddingVertical: 16,
    borderRadius: 12, justifyContent: 'center',
  },
  countryCodeText: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  input: {
    flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 16, paddingVertical: 16,
    borderRadius: 12, fontSize: 16, color: '#1F2937',
  },
  button: {
    backgroundColor: '#FF6B9D', paddingVertical: 16, borderRadius: 12,
    alignItems: 'center', height: 56, justifyContent: 'center',
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});

export default PhoneLoginScreen;
