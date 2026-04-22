import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppDispatch } from '../../store/hooks';
import { setHostProfile } from '../../store/slices/hostSlice';
import { updateUser } from '../../store/slices/userSlice';
import { hostApi } from '../../services/api/host.api';
import { HostStackParamList } from '../../navigation/HostNavigator';
import { COLORS } from '../../constants/theme';

type Nav = StackNavigationProp<HostStackParamList, 'HostRegistration'>;

const GENDERS = [
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'other', label: 'Other' },
];

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'Hindi' },
  { id: 'ta', label: 'Tamil' },
  { id: 'te', label: 'Telugu' },
  { id: 'kn', label: 'Kannada' },
  { id: 'ml', label: 'Malayalam' },
  { id: 'mr', label: 'Marathi' },
  { id: 'bn', label: 'Bengali' },
];

const INTEREST_TAGS = [
  'Listening', 'Cooking', 'Music', 'Movies', 'Books',
  'Fitness', 'Travel', 'Gaming', 'Arts', 'Technology',
  'Fashion', 'Spirituality', 'Yoga', 'Dance', 'Comedy',
];

const TEAL = COLORS.teal;

const Step1 = ({ data, onChange }: any) => (
  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.stepContent}>
    <Text style={styles.stepTitle}>Basic Information</Text>
    <Text style={styles.stepSub}>Tell us about yourself</Text>

    <Text style={styles.label}>Full Name *</Text>
    <TextInput
      style={styles.input}
      placeholder="Your full name"
      placeholderTextColor={COLORS.textMuted}
      value={data.name}
      onChangeText={v => onChange('name', v)}
    />

    <Text style={styles.label}>Date of Birth *</Text>
    <TextInput
      style={styles.input}
      placeholder="DD/MM/YYYY"
      placeholderTextColor={COLORS.textMuted}
      value={data.dateOfBirth}
      onChangeText={v => onChange('dateOfBirth', v)}
      keyboardType="number-pad"
    />

    <Text style={styles.label}>Gender *</Text>
    <View style={styles.chipRow}>
      {GENDERS.map(g => (
        <TouchableOpacity
          key={g.id}
          style={[styles.chip, data.gender === g.id && styles.chipActive]}
          onPress={() => onChange('gender', g.id)}
        >
          <Text style={[styles.chipText, data.gender === g.id && styles.chipTextActive]}>{g.label}</Text>
        </TouchableOpacity>
      ))}
    </View>

    <Text style={styles.label}>Languages You Speak *</Text>
    <View style={styles.chipRow}>
      {LANGUAGES.map(l => {
        const selected = data.languages.includes(l.id);
        return (
          <TouchableOpacity
            key={l.id}
            style={[styles.chip, selected && styles.chipActive]}
            onPress={() => {
              const langs = selected
                ? data.languages.filter((x: string) => x !== l.id)
                : [...data.languages, l.id];
              onChange('languages', langs);
            }}
          >
            <Text style={[styles.chipText, selected && styles.chipTextActive]}>{l.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </ScrollView>
);

const Step2 = ({ data, onChange }: any) => (
  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.stepContent}>
    <Text style={styles.stepTitle}>Your Profile</Text>
    <Text style={styles.stepSub}>Help users discover you</Text>

    <Text style={styles.label}>Bio (min 50 chars) *</Text>
    <TextInput
      style={[styles.input, styles.textArea]}
      placeholder="Tell users a bit about yourself — your personality, what you enjoy talking about..."
      placeholderTextColor={COLORS.textMuted}
      value={data.bio}
      onChangeText={v => onChange('bio', v)}
      multiline
      numberOfLines={5}
      textAlignVertical="top"
    />
    <Text style={styles.charCount}>{data.bio.length} / 500</Text>

    <Text style={styles.label}>Interests & Skills</Text>
    <View style={styles.chipRow}>
      {INTEREST_TAGS.map(tag => {
        const selected = data.interestTags.includes(tag);
        return (
          <TouchableOpacity
            key={tag}
            style={[styles.chip, selected && styles.chipActive]}
            onPress={() => {
              const tags = selected
                ? data.interestTags.filter((x: string) => x !== tag)
                : [...data.interestTags, tag];
              onChange('interestTags', tags);
            }}
          >
            <Text style={[styles.chipText, selected && styles.chipTextActive]}>{tag}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </ScrollView>
);

const Step3 = ({ data, onChange }: any) => (
  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.stepContent}>
    <Text style={styles.stepTitle}>Documents</Text>
    <Text style={styles.stepSub}>Required for verification — kept secure</Text>

    <View style={styles.infoBox}>
      <Ionicons name="information-circle" size={20} color={TEAL} />
      <Text style={styles.infoText}>
        Upload document URLs (Aadhaar/PAN). In production this will use camera/gallery directly.
      </Text>
    </View>

    <Text style={styles.label}>Government ID URL (Aadhaar/PAN) *</Text>
    <TextInput
      style={styles.input}
      placeholder="https://..."
      placeholderTextColor={COLORS.textMuted}
      value={data.kycIdDocUrl}
      onChangeText={v => onChange('kycIdDocUrl', v)}
      autoCapitalize="none"
    />

    <Text style={styles.label}>Verification Selfie URL *</Text>
    <TextInput
      style={styles.input}
      placeholder="https://..."
      placeholderTextColor={COLORS.textMuted}
      value={data.kycSelfieUrl}
      onChangeText={v => onChange('kycSelfieUrl', v)}
      autoCapitalize="none"
    />

    <Text style={styles.noteText}>
      Your documents are reviewed by our team within 24 hours. We do not share them with anyone.
    </Text>
  </ScrollView>
);

const Step4 = ({ data, onChange }: any) => (
  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.stepContent}>
    <Text style={styles.stepTitle}>Payout Details</Text>
    <Text style={styles.stepSub}>How we'll pay you</Text>

    <Text style={styles.label}>UPI ID *</Text>
    <TextInput
      style={styles.input}
      placeholder="yourname@upi"
      placeholderTextColor={COLORS.textMuted}
      value={data.upiId}
      onChangeText={v => onChange('upiId', v)}
      autoCapitalize="none"
    />

    <View style={styles.divider}>
      <View style={styles.dividerLine} />
      <Text style={styles.dividerText}>or bank account</Text>
      <View style={styles.dividerLine} />
    </View>

    <Text style={styles.label}>Account Holder Name</Text>
    <TextInput
      style={styles.input}
      placeholder="As on bank account"
      placeholderTextColor={COLORS.textMuted}
      value={data.bankAccountName}
      onChangeText={v => onChange('bankAccountName', v)}
    />

    <Text style={styles.label}>Account Number</Text>
    <TextInput
      style={styles.input}
      placeholder="Bank account number"
      placeholderTextColor={COLORS.textMuted}
      value={data.bankAccountNumber}
      onChangeText={v => onChange('bankAccountNumber', v)}
      keyboardType="number-pad"
    />

    <Text style={styles.label}>IFSC Code</Text>
    <TextInput
      style={styles.input}
      placeholder="XXXX0000000"
      placeholderTextColor={COLORS.textMuted}
      value={data.bankIfsc}
      onChangeText={v => onChange('bankIfsc', v.toUpperCase())}
      autoCapitalize="characters"
    />
  </ScrollView>
);

const Step5 = ({ data, onChange }: any) => (
  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.stepContent}>
    <Text style={styles.stepTitle}>Terms & Agreement</Text>
    <Text style={styles.stepSub}>Please read and accept</Text>

    <View style={styles.termBox}>
      {[
        'I am 21 years of age or older.',
        'I will maintain a respectful, professional demeanor on every call.',
        'I will NOT share personal contact details (phone, social media, UPI) with users.',
        'I understand that off-platform contact will result in permanent account suspension.',
        'I agree to complete all 5 mandatory training modules before going live.',
        'LonelyApp reserves the right to review calls for quality and safety.',
        'Payouts are processed every 3 days. Minimum withdrawal is ₹500.',
      ].map((term, i) => (
        <View key={i} style={styles.termItem}>
          <Ionicons name="checkmark-circle" size={18} color={TEAL} style={{ marginTop: 2 }} />
          <Text style={styles.termText}>{term}</Text>
        </View>
      ))}
    </View>

    <TouchableOpacity
      style={[styles.agreeBtn, data.termsAccepted && styles.agreeBtnActive]}
      onPress={() => onChange('termsAccepted', !data.termsAccepted)}
    >
      <Ionicons
        name={data.termsAccepted ? 'checkbox' : 'square-outline'}
        size={22}
        color={data.termsAccepted ? TEAL : COLORS.textMuted}
      />
      <Text style={[styles.agreeText, data.termsAccepted && styles.agreeTextActive]}>
        I agree to all terms and conditions
      </Text>
    </TouchableOpacity>
  </ScrollView>
);

const HostRegistrationScreen = () => {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    dateOfBirth: '',
    gender: '',
    languages: [] as string[],
    bio: '',
    interestTags: [] as string[],
    kycIdDocUrl: '',
    kycSelfieUrl: '',
    upiId: '',
    bankAccountName: '',
    bankAccountNumber: '',
    bankIfsc: '',
    termsAccepted: false,
  });

  const onChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const STEPS = [
    { component: Step1, title: 'Basic Info' },
    { component: Step2, title: 'Profile' },
    { component: Step3, title: 'Documents' },
    { component: Step4, title: 'Payout' },
    { component: Step5, title: 'Terms' },
  ];

  const canProceed = () => {
    if (step === 0) return formData.name.trim().length > 1 && formData.gender && formData.languages.length > 0;
    if (step === 1) return formData.bio.trim().length >= 50;
    if (step === 2) return formData.kycIdDocUrl && formData.kycSelfieUrl;
    if (step === 3) return formData.upiId.trim().length > 3 || formData.bankAccountNumber.trim().length > 5;
    if (step === 4) return formData.termsAccepted;
    return false;
  };

  const handleNext = async () => {
    if (step < STEPS.length - 1) {
      setStep(s => s + 1);
      return;
    }

    setLoading(true);
    try {
      const [dd, mm, yyyy] = formData.dateOfBirth.split('/');
      const dob = yyyy && mm && dd ? `${yyyy}-${mm}-${dd}` : undefined;

      const result = await hostApi.register({
        name: formData.name,
        gender: formData.gender,
        languages: formData.languages,
        bio: formData.bio,
        dateOfBirth: dob,
        interestTags: formData.interestTags,
      });

      await hostApi.submitKyc({
        kycIdDocUrl: formData.kycIdDocUrl,
        kycSelfieUrl: formData.kycSelfieUrl,
        dateOfBirth: dob ?? '',
        upiId: formData.upiId || undefined,
      });

      if (formData.bankAccountName || formData.bankAccountNumber) {
        await hostApi.updateProfile({
          bankAccountName: formData.bankAccountName,
          bankAccountNumber: formData.bankAccountNumber,
          bankIfsc: formData.bankIfsc,
        });
      }

      dispatch(updateUser({ agentId: result.agentId }));

      const profile = await hostApi.getProfile();
      dispatch(setHostProfile(profile as any));

      navigation.reset({ index: 0, routes: [{ name: 'HostTraining', params: { moduleIndex: 0 } }] });
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const CurrentStep = STEPS[step].component;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient colors={['#071A14', COLORS.bg]} style={StyleSheet.absoluteFillObject} />

      {/* Header */}
      <View style={styles.header}>
        {step > 0 && (
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep(s => s - 1)}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        )}
        <View style={styles.headerCenter}>
          <Text style={styles.headerLabel}>Step {step + 1} of {STEPS.length}</Text>
        </View>
      </View>

      {/* Progress */}
      <View style={styles.progressRow}>
        {STEPS.map((_, i) => (
          <View key={i} style={[
            styles.progressDot,
            i <= step && { backgroundColor: TEAL, width: i === step ? 24 : 8 },
          ]} />
        ))}
      </View>

      {/* Step Content */}
      <View style={{ flex: 1 }}>
        <CurrentStep data={formData} onChange={onChange} />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextBtn, (!canProceed() || loading) && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!canProceed() || loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.nextBtnText}>
                {step === STEPS.length - 1 ? 'Submit Application' : 'Continue'}
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20,
    paddingTop: 56, paddingBottom: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.surface2,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerLabel: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600', letterSpacing: 0.5 },

  progressRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 20, marginBottom: 8, alignItems: 'center' },
  progressDot: { height: 6, width: 8, borderRadius: 3, backgroundColor: COLORS.border },

  stepContent: { padding: 20, paddingBottom: 40 },
  stepTitle: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 6, letterSpacing: -0.5 },
  stepSub: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 28 },

  label: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 },
  input: {
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: COLORS.textPrimary, marginBottom: 20,
  },
  textArea: { minHeight: 120 },
  charCount: { color: COLORS.textMuted, fontSize: 12, textAlign: 'right', marginTop: -16, marginBottom: 20 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20,
    backgroundColor: COLORS.surface2, borderWidth: 1.5, borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: 'rgba(67,198,172,0.15)', borderColor: TEAL },
  chipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: TEAL },

  infoBox: {
    backgroundColor: 'rgba(67,198,172,0.1)', borderRadius: 12, padding: 14,
    flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginBottom: 24,
    borderWidth: 1, borderColor: 'rgba(67,198,172,0.25)',
  },
  infoText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 18, flex: 1 },
  noteText: { color: COLORS.textMuted, fontSize: 13, lineHeight: 18, marginTop: 8 },

  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { color: COLORS.textMuted, fontSize: 12 },

  termBox: {
    backgroundColor: COLORS.surface, borderRadius: 16, padding: 20,
    gap: 14, marginBottom: 24, borderWidth: 1, borderColor: COLORS.border,
  },
  termItem: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  termText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19, flex: 1 },

  agreeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16,
    backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.border,
  },
  agreeBtnActive: { borderColor: TEAL, backgroundColor: 'rgba(67,198,172,0.1)' },
  agreeText: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '600', flex: 1 },
  agreeTextActive: { color: TEAL },

  footer: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 12 },
  nextBtn: {
    backgroundColor: TEAL, borderRadius: 16, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  nextBtnDisabled: { opacity: 0.45 },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});

export default HostRegistrationScreen;
