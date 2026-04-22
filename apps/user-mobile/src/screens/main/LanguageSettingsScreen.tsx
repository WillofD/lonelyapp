import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList, StatusBar, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { updateUser } from '../../store/slices/userSlice';
import { userApi } from '../../services/api/user.api';
import { LANGUAGES } from '../auth/LanguageSelectionScreen';
import { COLORS } from '../../constants/theme';

const LanguageSettingsScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const currentLanguage = useAppSelector(s => s.user.currentUser?.language ?? 'en');

  const [selectedLanguage, setSelectedLanguage] = useState<string>(currentLanguage);
  const [isSaving, setIsSaving] = useState(false);

  const hasChanged = selectedLanguage !== currentLanguage;

  const handleSave = async () => {
    if (!hasChanged || isSaving) return;
    setIsSaving(true);

    dispatch(updateUser({ language: selectedLanguage }));

    try {
      await userApi.updateLanguage(selectedLanguage);
    } catch {
      // Redux already updated optimistically — backend will sync on next real login
    }

    setIsSaving(false);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#130920" />
      <LinearGradient colors={['#18092A', COLORS.bg]} style={StyleSheet.absoluteFillObject} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Ionicons name="close" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.title}>Language</Text>
        <View style={styles.closePlaceholder} />
      </View>

      <Text style={styles.sub}>Companions speaking this language will be shown first</Text>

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
          style={[styles.button, (!hasChanged || isSaving) && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={!hasChanged || isSaving}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={hasChanged ? ['#FF8FA3', '#FF6B9D', '#C84B99'] : [COLORS.surface2, COLORS.surface2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGrad}
          >
            <Text style={[styles.buttonText, !hasChanged && styles.buttonTextDim]}>
              {isSaving ? 'Saving...' : 'Save Language'}
            </Text>
            {!isSaving && (
              <Ionicons name="checkmark-circle" size={20} color={hasChanged ? '#fff' : COLORS.textMuted} />
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 56, paddingHorizontal: 20, paddingBottom: 6,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.surface2, alignItems: 'center', justifyContent: 'center',
  },
  closePlaceholder: { width: 36 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.4 },

  sub: {
    fontSize: 13, color: COLORS.textSecondary, lineHeight: 20,
    paddingHorizontal: 28, paddingTop: 10, paddingBottom: 20,
  },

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
  buttonDisabled: { opacity: 0.55 },
  buttonGrad: {
    paddingVertical: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  buttonTextDim: { color: COLORS.textMuted },
});

export default LanguageSettingsScreen;
