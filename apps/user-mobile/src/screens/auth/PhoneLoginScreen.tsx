import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  Alert, ActivityIndicator, StatusBar, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { authApi } from '../../services/api';
import { COLORS } from '../../constants/theme';

type Nav = StackNavigationProp<AuthStackParamList, 'PhoneLogin'>;

const PhoneLoginScreen = () => {
  const navigation = useNavigation<Nav>();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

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

  const isReady = phone.length === 10;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
            <Ionicons name="call" size={28} color="#fff" />
          </LinearGradient>

          <Text style={styles.title}>Your Number</Text>
          <Text style={styles.sub}>We'll send a verification code to confirm it's you</Text>

          <View style={[styles.inputRow, focused && styles.inputRowFocused]}>
            <View style={styles.countryChip}>
              <Text style={styles.flag}>🇮🇳</Text>
              <Text style={styles.countryCode}>+91</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="10-digit number"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="phone-pad"
              maxLength={10}
              value={phone}
              onChangeText={setPhone}
              editable={!loading}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              autoFocus
            />
          </View>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            onPress={handleSendOTP}
            disabled={loading || !isReady}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={isReady ? ['#FF8FA3', '#FF6B9D', '#C84B99'] : [COLORS.surface2, COLORS.surface2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.sendBtn, !isReady && styles.sendBtnDisabled]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={[styles.sendText, !isReady && styles.sendTextDim]}>Send OTP</Text>
                  <Ionicons name="arrow-forward" size={20} color={isReady ? '#fff' : COLORS.textMuted} />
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
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, borderRadius: 16,
    borderWidth: 1.5, borderColor: COLORS.border, overflow: 'hidden',
  },
  inputRowFocused: { borderColor: COLORS.primary },
  countryChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 16, paddingVertical: 18,
    borderRightWidth: 1, borderRightColor: COLORS.border,
  },
  flag: { fontSize: 18 },
  countryCode: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 15 },
  input: {
    flex: 1, paddingHorizontal: 16, paddingVertical: 18,
    fontSize: 17, color: COLORS.textPrimary, letterSpacing: 1,
  },
  footer: { paddingHorizontal: 28, paddingBottom: 44 },
  sendBtn: {
    borderRadius: 18, paddingVertical: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  sendBtnDisabled: { opacity: 0.65 },
  sendText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  sendTextDim: { color: COLORS.textMuted },
});

export default PhoneLoginScreen;
