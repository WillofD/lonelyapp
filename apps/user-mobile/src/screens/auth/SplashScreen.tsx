import React, { useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import LogoMark from '../../components/LogoMark';
import { COLORS } from '../../constants/theme';

type Nav = StackNavigationProp<AuthStackParamList, 'Splash'>;

const SplashScreen = () => {
  const navigation = useNavigation<Nav>();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient
        colors={['#1A0A28', '#0D0E1C', COLORS.bg]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      {/* Glow orb */}
      <View style={styles.glowOrb} />
      <View style={styles.glowOrbSmall} />

      <View style={styles.logoBlock}>
        <LogoMark size={80} showText={false} />
        <Text style={styles.appName}>LonelyApp</Text>
        <Text style={styles.tagline}>Connect. Talk. Feel Better.</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dotRow}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
        <Text style={styles.footerText}>Made with love in India 🇮🇳</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOrb: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: COLORS.primary,
    opacity: 0.1,
    top: '15%',
    alignSelf: 'center',
  },
  glowOrbSmall: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#9B2C6B',
    opacity: 0.12,
    bottom: '25%',
    right: '10%',
  },
  logoBlock: {
    alignItems: 'center',
    gap: 16,
  },
  appName: {
    fontSize: 38,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -1.2,
  },
  tagline: {
    fontSize: 15,
    color: COLORS.textSecondary,
    letterSpacing: 0.4,
    marginTop: -6,
  },
  footer: {
    position: 'absolute',
    bottom: 52,
    alignItems: 'center',
    gap: 14,
  },
  dotRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.textMuted,
  },
  dotActive: {
    width: 22,
    backgroundColor: COLORS.primary,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
});

export default SplashScreen;
