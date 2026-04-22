import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { COLORS } from '../../constants/theme';

export const LANGUAGES = [
  { id: 'en', name: 'English', native: 'English', flag: '🇬🇧' },
  { id: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
  { id: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
  { id: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
  { id: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { id: 'ml', name: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳' },
  { id: 'mr', name: 'Marathi', native: 'मराठी', flag: '🇮🇳' },
  { id: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇮🇳' },
];

export const LANGUAGE_LABELS: Record<string, string> = Object.fromEntries(
  LANGUAGES.map(l => [l.id, l.name])
);

type RouteType = RouteProp<AuthStackParamList, 'LanguageSelection'>;
type Nav = StackNavigationProp<AuthStackParamList, 'LanguageSelection'>;

const LanguageSelectionScreen = () => {
  const route = useRoute<RouteType>();
  const navigation = useNavigation<Nav>();
  const { accessToken, refreshToken, userId, phoneNumber, isFirstCall } = route.params;

  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    if (!selectedLanguage) return;
    setIsLoading(true);
    navigation.navigate('RolePicker', {
      accessToken,
      refreshToken,
      userId,
      phoneNumber,
      isFirstCall,
      language: selectedLanguage,
    });
    setIsLoading(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient
        colors={['#18092A', COLORS.bg]}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Language</Text>
        <Text style={styles.sub}>We'll show you companions who speak your language</Text>
      </View>

      <FlatList
        data={LANGUAGES}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item }) => {
          const isSelected = selectedLanguage === item.id;
          return (
            <TouchableOpacity
              style={[styles.langCard, isSelected && styles.langCardSelected]}
              onPress={() => setSelectedLanguage(item.id)}
              activeOpacity={0.8}
            >
              {isSelected && (
                <LinearGradient
                  colors={['rgba(255,107,157,0.14)', 'rgba(200,75,153,0.08)']}
                  style={StyleSheet.absoluteFillObject}
                />
              )}
              <Text style={styles.langFlag}>{item.flag}</Text>
              <Text style={[styles.langName, isSelected && styles.langNameSelected]}>
                {item.name}
              </Text>
              <Text style={[styles.langNative, isSelected && styles.langNativeSelected]}>
                {item.native}
              </Text>
              {isSelected && (
                <View style={styles.checkBadge}>
                  <Ionicons name="checkmark" size={11} color="#fff" />
                </View>
              )}
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, (isLoading || !selectedLanguage) && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={isLoading || !selectedLanguage}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={selectedLanguage ? ['#FF8FA3', '#FF6B9D', '#C84B99'] : [COLORS.surface2, COLORS.surface2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGrad}
          >
            <Text style={[styles.buttonText, !selectedLanguage && styles.buttonTextDim]}>
              {isLoading ? 'Setting up...' : 'Continue'}
            </Text>
            <Ionicons name="arrow-forward" size={20} color={selectedLanguage ? '#fff' : COLORS.textMuted} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingHorizontal: 28, paddingTop: 68, paddingBottom: 24 },
  title: { fontSize: 30, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.8, marginBottom: 8 },
  sub: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 22 },
  grid: { paddingHorizontal: 20, paddingBottom: 16 },
  gridRow: { justifyContent: 'space-between', marginBottom: 12 },
  langCard: {
    flex: 0.48, backgroundColor: COLORS.surface, borderRadius: 16, padding: 16,
    borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center',
    overflow: 'hidden', position: 'relative',
  },
  langCardSelected: { borderColor: COLORS.primary },
  langFlag: { fontSize: 28, marginBottom: 10 },
  langName: { fontSize: 15, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 3 },
  langNameSelected: { color: COLORS.primary },
  langNative: { fontSize: 13, color: COLORS.textMuted },
  langNativeSelected: { color: COLORS.textSecondary },
  checkBadge: {
    position: 'absolute', top: 10, right: 10,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  footer: { paddingHorizontal: 28, paddingBottom: 44 },
  button: { borderRadius: 18, overflow: 'hidden' },
  buttonDisabled: { opacity: 0.65 },
  buttonGrad: {
    paddingVertical: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  buttonTextDim: { color: COLORS.textMuted },
});

export default LanguageSelectionScreen;
