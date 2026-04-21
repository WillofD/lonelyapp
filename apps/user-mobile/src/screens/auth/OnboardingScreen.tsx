import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import LogoMark from '../../components/LogoMark';
import { COLORS } from '../../constants/theme';

type Nav = StackNavigationProp<AuthStackParamList, 'Onboarding'>;

const features = [
  { icon: 'videocam' as const, label: 'HD Video & Audio Calls', desc: 'Crystal-clear connections, every time' },
  { icon: 'shield-checkmark' as const, label: 'Safe & Verified', desc: 'Every companion is vetted & verified' },
  { icon: 'star' as const, label: 'Starting at ₹1', desc: 'Exclusive first call bonus for new users' },
];

const OnboardingScreen = () => {
  const navigation = useNavigation<Nav>();

  const handleGetStarted = () => {
    navigation.navigate('PhoneLogin');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient
        colors={['#1B0A2C', '#0E0F1C', COLORS.bg]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
      />

      {/* Decorative blobs */}
      <View style={[styles.blob, { top: -100, right: -80, width: 280, height: 280, opacity: 0.08 }]} />
      <View style={[styles.blob, { bottom: 100, left: -90, width: 220, height: 220, opacity: 0.06 }]} />

      <View style={styles.content}>
        <View style={styles.logoWrap}>
          <LogoMark size={48} showText horizontal textColor={COLORS.textPrimary} />
        </View>

        {/* Live badge */}
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveBadgeText}>2M+ Conversations Daily</Text>
        </View>

        <Text style={styles.headline}>
          Your Next{'\n'}
          <Text style={styles.headlineAccent}>Real Connection</Text>
          {'\n'}Awaits You
        </Text>

        <View style={styles.featureList}>
          {features.map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={styles.featureIconWrap}>
                <Ionicons name={f.icon} size={18} color={COLORS.primary} />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureLabel}>{f.label}</Text>
                <Text style={styles.featureDesc}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.ctaSection}>
        <TouchableOpacity onPress={handleGetStarted} activeOpacity={0.88}>
          <LinearGradient
            colors={['#FF8FA3', '#FF6B9D', '#C84B99']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaText}>Get Started Free</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
        <Text style={styles.ctaNote}>No subscription · Cancel anytime</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  blob: { position: 'absolute', borderRadius: 9999, backgroundColor: COLORS.primary },
  content: { flex: 1, paddingHorizontal: 28, paddingTop: 60, justifyContent: 'center' },
  logoWrap: { marginBottom: 32 },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.surface2, paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20, alignSelf: 'flex-start', marginBottom: 28,
    borderWidth: 1, borderColor: COLORS.border,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.green },
  liveBadgeText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  headline: {
    fontSize: 42, fontWeight: '800', color: COLORS.textPrimary,
    lineHeight: 50, letterSpacing: -1.5, marginBottom: 40,
  },
  headlineAccent: { color: COLORS.primary },
  featureList: { gap: 18 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  featureIconWrap: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: COLORS.surface2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  featureText: { flex: 1 },
  featureLabel: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 2 },
  featureDesc: { color: COLORS.textSecondary, fontSize: 13 },
  ctaSection: { paddingHorizontal: 28, paddingBottom: 50 },
  ctaButton: {
    borderRadius: 18, paddingVertical: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  ctaText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  ctaNote: { color: COLORS.textMuted, textAlign: 'center', fontSize: 12, marginTop: 14 },
});

export default OnboardingScreen;
