import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch } from '../../store/hooks';
import { setCredentials } from '../../store/slices/authSlice';
import { setUser } from '../../store/slices/userSlice';
import * as SecureStore from 'expo-secure-store';
import { COLORS } from '../../constants/theme';

const LANGUAGES = [
  { id: 'en', name: 'English', native: 'English', flag: '🇬🇧' },
  { id: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
  { id: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
  { id: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
  { id: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { id: 'ml', name: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳' },
  { id: 'mr', name: 'Marathi', native: 'मराठी', flag: '🇮🇳' },
  { id: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇮🇳' },
];

const LanguageSelectionScreen = () => {
  const dispatch = useAppDispatch();
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const toggleLanguage = (languageId: string) => {
    if (selectedLanguages.includes(languageId)) {
      setSelectedLanguages(selectedLanguages.filter(id => id !== languageId));
    } else {
      setSelectedLanguages([...selectedLanguages, languageId]);
    }
  };

  const handleContinue = async () => {
    if (selectedLanguages.length === 0) {
      return;
    }

    setIsLoading(true);

    // TODO: Call API to save language preferences
    // For now, mock login
    const mockTokens = {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      userId: 'mock-user-id',
      phoneNumber: '+919876543210',
    };

    const mockUser = {
      id: 'mock-user-id',
      phoneNumber: '+919876543210',
      languages: selectedLanguages,
      isFirstCall: true,
      createdAt: new Date().toISOString(),
    };

    // Store tokens
    await SecureStore.setItemAsync('accessToken', mockTokens.accessToken);
    await SecureStore.setItemAsync('refreshToken', mockTokens.refreshToken);

    // Update Redux store
    dispatch(setCredentials(mockTokens));
    dispatch(setUser(mockUser));

    setIsLoading(false);
  };

  const hasSelection = selectedLanguages.length > 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient
        colors={['#18092A', COLORS.bg]}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Languages</Text>
        <Text style={styles.sub}>We'll match you with companions who speak your language</Text>
      </View>

      <FlatList
        data={LANGUAGES}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item }) => {
          const isSelected = selectedLanguages.includes(item.id);
          return (
            <TouchableOpacity
              style={[styles.langCard, isSelected && styles.langCardSelected]}
              onPress={() => toggleLanguage(item.id)}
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
        {hasSelection && (
          <Text style={styles.selectedCount}>
            {selectedLanguages.length} language{selectedLanguages.length > 1 ? 's' : ''} selected
          </Text>
        )}
        <TouchableOpacity
          style={[styles.button, (isLoading || !hasSelection) && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={isLoading || !hasSelection}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={hasSelection ? ['#FF8FA3', '#FF6B9D', '#C84B99'] : [COLORS.surface2, COLORS.surface2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGrad}
          >
            <Text style={[styles.buttonText, !hasSelection && styles.buttonTextDim]}>
              {isLoading ? 'Setting up...' : 'Continue'}
            </Text>
            <Ionicons name="arrow-forward" size={20} color={hasSelection ? '#fff' : COLORS.textMuted} />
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
  selectedCount: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center', marginBottom: 14 },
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
