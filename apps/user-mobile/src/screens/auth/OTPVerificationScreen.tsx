import React, { useState } from 'react';
import {
  Text, TextInput, StyleSheet, TouchableOpacity,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform, View, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { authApi } from '../../services/api';
import { useAppDispatch } from '../../store/hooks';
import { setCredentials } from '../../store/slices/authSlice';
import { setUser } from '../../store/slices/userSlice';
import { COLORS } from '../../constants/theme';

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

  const isReady = otp.length === 6;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
        <LinearGradient
          colors={['#18092A', COLORS.bg]}
          style={StyleSheet.absoluteFillObject}
        />

        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <View style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </View>
        </TouchableOpacity>

        <View style={styles.content}>
          <LinearGradient
            colors={['#FF8FA3', '#C84B99']}
            style={styles.iconGrad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="shield-checkmark" size={28} color="#fff" />
          </LinearGradient>

          <Text style={styles.title}>Verify Code</Text>
          <Text style={styles.sub}>
            Enter the 6-digit code sent to{'\n'}
            <Text style={styles.phoneHighlight}>{phoneNumber}</Text>
          </Text>

          <TextInput
            style={[styles.otpInput, isReady && styles.otpInputReady]}
            placeholder="● ● ● ● ● ●"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="number-pad"
            maxLength={6}
            value={otp}
            onChangeText={v => {
              setOtp(v);
              if (v.length === 6) handleVerifyOTP();
            }}
            editable={!loading}
            autoFocus
          />

          <TouchableOpacity style={styles.resendRow} onPress={handleResend} disabled={resending}>
            <Text style={styles.resendText}>
              {resending ? 'Sending...' : "Didn't receive it?"}
            </Text>
            {!resending && <Text style={styles.resendLink}>  Resend Code</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            onPress={handleVerifyOTP}
            disabled={loading || !isReady}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={isReady ? ['#FF8FA3', '#FF6B9D', '#C84B99'] : [COLORS.surface2, COLORS.surface2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.verifyBtn, !isReady && styles.btnDisabled]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={[styles.verifyText, !isReady && styles.verifyTextDim]}>Verify & Continue</Text>
                  <Ionicons name="checkmark-circle" size={20} color={isReady ? '#fff' : COLORS.textMuted} />
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  back: { position: 'absolute', top: 56, left: 20, zIndex: 10 },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: COLORS.surface2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  content: { flex: 1, paddingHorizontal: 28, paddingTop: 120 },
  iconGrad: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.8, marginBottom: 10 },
  sub: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 22, marginBottom: 36 },
  phoneHighlight: { color: COLORS.primary, fontWeight: '700' },
  otpInput: {
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 16, paddingHorizontal: 20, paddingVertical: 22,
    fontSize: 30, textAlign: 'center', letterSpacing: 14, color: COLORS.textPrimary,
    marginBottom: 24,
  },
  otpInputReady: { borderColor: COLORS.primary },
  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  resendText: { color: COLORS.textSecondary, fontSize: 14 },
  resendLink: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  footer: { paddingHorizontal: 28, paddingBottom: 44 },
  verifyBtn: {
    borderRadius: 18, paddingVertical: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  btnDisabled: { opacity: 0.65 },
  verifyText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  verifyTextDim: { color: COLORS.textMuted },
});

export default OTPVerificationScreen;
