import React, { useState } from 'react';
import {
  Text, TextInput, StyleSheet, TouchableOpacity,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { authApi } from '../../services/api';
import { useAppDispatch } from '../../store/hooks';
import { setCredentials } from '../../store/slices/authSlice';
import { setUser } from '../../store/slices/userSlice';

type RoutePropType = RouteProp<AuthStackParamList, 'OTPVerification'>;
type Nav = StackNavigationProp<AuthStackParamList, 'OTPVerification'>;

const OTPVerificationScreen = () => {
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const { phoneNumber } = route.params;

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) return;

    setLoading(true);
    try {
      const data = await authApi.verifyOTP(phoneNumber, otp);

      dispatch(setCredentials({
        accessToken: data.tokens.accessToken,
        refreshToken: data.tokens.refreshToken,
        userId: data.user.id,
        phoneNumber: data.user.phone,
      }));
      dispatch(setUser({
        id: data.user.id,
        phoneNumber: data.user.phone,
        name: data.user.name ?? undefined,
        languages: ['en'],
        isFirstCall: data.user.isFirstCall,
        createdAt: new Date().toISOString(),
      }));
    } catch (err: any) {
      Alert.alert('Invalid Code', err?.response?.data?.message || 'Please check the code and try again');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await authApi.sendOTP(phoneNumber);
      const hint = res.otp ? `\n\n(Dev OTP: ${res.otp})` : '';
      Alert.alert('Code Resent', `New code sent to ${phoneNumber}${hint}`);
    } catch {
      Alert.alert('Error', 'Could not resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Verify Code</Text>
      <Text style={styles.subtitle}>
        Enter the 6-digit code sent to{'\n'}{phoneNumber}
      </Text>

      <TextInput
        style={styles.otpInput}
        placeholder="000000"
        keyboardType="number-pad"
        maxLength={6}
        value={otp}
        onChangeText={setOtp}
        editable={!loading}
        autoFocus
        placeholderTextColor="#D1D5DB"
      />

      <TouchableOpacity
        style={[styles.button, (loading || otp.length !== 6) && styles.buttonDisabled]}
        onPress={handleVerifyOTP}
        disabled={loading || otp.length !== 6}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>Verify & Continue</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity style={styles.resendBtn} onPress={handleResend} disabled={resending}>
        <Text style={styles.resendText}>
          {resending ? 'Sending...' : "Didn't receive it? Resend Code"}
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24, paddingTop: 60 },
  back: { marginBottom: 32 },
  backText: { fontSize: 16, color: '#FF6B9D', fontWeight: '600' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#6B7280', marginBottom: 40, lineHeight: 24 },
  otpInput: {
    backgroundColor: '#F3F4F6', paddingHorizontal: 16, paddingVertical: 20,
    borderRadius: 12, fontSize: 32, textAlign: 'center', letterSpacing: 12,
    marginBottom: 32, color: '#1F2937',
  },
  button: {
    backgroundColor: '#FF6B9D', paddingVertical: 16, borderRadius: 12,
    alignItems: 'center', height: 56, justifyContent: 'center',
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  resendBtn: { alignItems: 'center', paddingVertical: 16 },
  resendText: { color: '#FF6B9D', fontSize: 16, fontWeight: '500' },
});

export default OTPVerificationScreen;
