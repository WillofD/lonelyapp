import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch } from '../../store/hooks';
import { setCredentials } from '../../store/slices/authSlice';
import { setUser } from '../../store/slices/userSlice';
import * as SecureStore from 'expo-secure-store';

const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'hi', name: 'Hindi' },
  { id: 'ta', name: 'Tamil' },
  { id: 'te', name: 'Telugu' },
  { id: 'kn', name: 'Kannada' },
  { id: 'ml', name: 'Malayalam' },
  { id: 'mr', name: 'Marathi' },
  { id: 'bn', name: 'Bengali' },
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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Languages</Text>
      <Text style={styles.subtitle}>Choose languages you can speak</Text>

      <FlatList
        data={LANGUAGES}
        keyExtractor={item => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.languageButton,
              selectedLanguages.includes(item.id) && styles.languageButtonSelected,
            ]}
            onPress={() => toggleLanguage(item.id)}
          >
            <Text
              style={[
                styles.languageText,
                selectedLanguages.includes(item.id) && styles.languageTextSelected,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={[
          styles.button,
          (isLoading || selectedLanguages.length === 0) && styles.buttonDisabled,
        ]}
        onPress={handleContinue}
        disabled={isLoading || selectedLanguages.length === 0}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Saving...' : 'Continue'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  languageButton: {
    flex: 0.48,
    backgroundColor: '#F3F4F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  languageButtonSelected: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FF6B9D',
  },
  languageText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  languageTextSelected: {
    color: '#FF6B9D',
  },
  button: {
    backgroundColor: '#FF6B9D',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default LanguageSelectionScreen;
