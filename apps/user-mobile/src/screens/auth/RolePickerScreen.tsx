import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, RouteProp } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import { useAppDispatch } from '../../store/hooks';
import { setCredentials } from '../../store/slices/authSlice';
import { setUser } from '../../store/slices/userSlice';
import { userApi } from '../../services/api/user.api';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { COLORS } from '../../constants/theme';

type RouteType = RouteProp<AuthStackParamList, 'RolePicker'>;

const ROLES = [
  {
    id: 'user' as const,
    icon: 'headset' as const,
    title: 'I want to chat',
    subtitle: 'Connect with friendly companions\nwhenever you need someone to talk to',
    gradient: ['#FF8FA3', '#FF6B9D', '#C84B99'] as [string, string, string],
  },
  {
    id: 'host' as const,
    icon: 'cash' as const,
    title: 'I want to earn',
    subtitle: 'Become a companion host and\nearn ₹6–10 per minute of your time',
    gradient: ['#43C6AC', '#1A8B70', '#0E6B55'] as [string, string, string],
  },
];

const RolePickerScreen = () => {
  const dispatch = useAppDispatch();
  const route = useRoute<RouteType>();
  const { accessToken, refreshToken, userId, phoneNumber, isFirstCall, language } = route.params;

  const [selectedRole, setSelectedRole] = useState<'user' | 'host' | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    if (!selectedRole) return;
    setIsLoading(true);

    try {
      await SecureStore.setItemAsync('accessToken', accessToken);
      await SecureStore.setItemAsync('refreshToken', refreshToken);

      dispatch(setCredentials({ accessToken, refreshToken, userId, phoneNumber }));
      dispatch(setUser({
        id: userId,
        phoneNumber,
        language,
        isFirstCall,
        createdAt: new Date().toISOString(),
        role: selectedRole,
        agentId: null,
      }));

      // Best-effort sync
      try {
        await userApi.updateLanguage(language);
      } catch {
        // Non-fatal
      }
    } catch {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient colors={['#18092A', COLORS.bg]} style={StyleSheet.absoluteFillObject} />

      <View style={styles.header}>
        <Text style={styles.title}>How would you like to use LonelyApp?</Text>
        <Text style={styles.sub}>You can switch anytime from your profile</Text>
      </View>

      <View style={styles.cards}>
        {ROLES.map(role => {
          const isSelected = selectedRole === role.id;
          return (
            <TouchableOpacity
              key={role.id}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => setSelectedRole(role.id)}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={isSelected ? role.gradient : ['transparent', 'transparent']}
                style={StyleSheet.absoluteFillObject}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <View style={[styles.iconWrap, { backgroundColor: isSelected ? 'rgba(255,255,255,0.25)' : COLORS.surface2 }]}>
                <Ionicons name={role.icon} size={32} color={isSelected ? '#fff' : COLORS.textSecondary} />
              </View>
              <Text style={[styles.roleTitle, isSelected && styles.roleTitleSelected]}>{role.title}</Text>
              <Text style={[styles.roleSub, isSelected && styles.roleSubSelected]}>{role.subtitle}</Text>
              {isSelected && (
                <View style={styles.checkBadge}>
                  <Ionicons name="checkmark-circle" size={24} color="#fff" />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, (!selectedRole || isLoading) && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!selectedRole || isLoading}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={selectedRole ? ['#FF8FA3', '#FF6B9D', '#C84B99'] : [COLORS.surface2, COLORS.surface2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGrad}
          >
            {isLoading
              ? <ActivityIndicator color="#fff" />
              : (
                <>
                  <Text style={[styles.buttonText, !selectedRole && styles.buttonTextDim]}>
                    Get Started
                  </Text>
                  <Ionicons name="arrow-forward" size={20} color={selectedRole ? '#fff' : COLORS.textMuted} />
                </>
              )
            }
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingHorizontal: 28, paddingTop: 72, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.8, marginBottom: 10 },
  sub: { fontSize: 14, color: COLORS.textSecondary },

  cards: { flex: 1, paddingHorizontal: 20, gap: 16 },
  card: {
    borderRadius: 24, padding: 28, borderWidth: 2, borderColor: COLORS.border,
    backgroundColor: COLORS.surface, overflow: 'hidden', position: 'relative',
    minHeight: 180,
  },
  cardSelected: { borderColor: 'transparent' },
  iconWrap: {
    width: 64, height: 64, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', marginBottom: 18,
  },
  roleTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8 },
  roleTitleSelected: { color: '#fff' },
  roleSub: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  roleSubSelected: { color: 'rgba(255,255,255,0.8)' },
  checkBadge: { position: 'absolute', top: 20, right: 20 },

  footer: { paddingHorizontal: 28, paddingBottom: 48, paddingTop: 24 },
  button: { borderRadius: 18, overflow: 'hidden' },
  buttonDisabled: { opacity: 0.65 },
  buttonGrad: {
    paddingVertical: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  buttonTextDim: { color: COLORS.textMuted },
});

export default RolePickerScreen;
