import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppDispatch } from '../../store/hooks';
import { updateHostProfile } from '../../store/slices/hostSlice';
import { hostApi } from '../../services/api/host.api';
import { HostStackParamList } from '../../navigation/HostNavigator';
import { COLORS } from '../../constants/theme';

type RouteType = RouteProp<HostStackParamList, 'HostTraining'>;
type Nav = StackNavigationProp<HostStackParamList, 'HostTraining'>;

const TEAL = COLORS.teal;

const MODULES = [
  {
    icon: 'chatbubbles' as const,
    title: 'Communication Quality & Tone',
    color: '#4FACFE',
    points: [
      'Always greet users warmly — first impressions set the tone for the whole call.',
      'Speak clearly and at a comfortable pace. Ask users to repeat if you didn\'t hear them.',
      'Be genuinely curious. Ask open-ended questions: "What made your day interesting?"',
      'Avoid dominating the conversation. Listen as much as you speak.',
      'If conversation lulls, have 3–4 topics ready (news, food, travel, hobbies).',
      'End every call with a warm close: "It was lovely talking to you today!"',
    ],
  },
  {
    icon: 'shield-checkmark' as const,
    title: 'Boundaries & Safety',
    color: '#FF6B9D',
    points: [
      'You have the right to end any call that makes you uncomfortable — no explanation needed.',
      'Do not share your personal phone number, location, or social media handles.',
      'If a user becomes inappropriate or aggressive: warn once, then end the call and report.',
      'Sexual or graphic content requests: decline firmly, end call immediately, and report.',
      'Trust your instincts — if something feels wrong, it probably is.',
      'Use the in-call report button for all incidents. Our safety team reviews every report within 2 hours.',
    ],
  },
  {
    icon: 'trending-up' as const,
    title: 'How to Earn More',
    color: '#FFB347',
    points: [
      'Your rating is everything. A 4.8+ rating puts you in the top browse positions.',
      'Repeat users = stable income. Make users feel heard and they\'ll come back.',
      'Go online during peak hours: 8–11 PM on weekdays, 3–11 PM on weekends.',
      'Fill your profile completely — bio, languages, interest tags all boost discoverability.',
      'Respond to call requests within 5 seconds. Slow acceptance drops your match priority.',
      'Hosts who complete 50+ calls per month unlock Elite tier (60% revenue share).',
    ],
  },
  {
    icon: 'alert-circle' as const,
    title: 'Handling Difficult Situations',
    color: '#FF8C00',
    points: [
      'For users who are sad or crying: listen with empathy, but avoid giving medical/mental health advice.',
      'If a user mentions self-harm: stay calm, encourage professional help, end the call, and flag to admin.',
      'For aggressive users: give one clear warning ("Please be respectful or I\'ll end the call"), then follow through.',
      'For users who seem intoxicated: keep conversation light, don\'t engage with anything irrational.',
      'Never argue with users — it always ends badly for your rating.',
      'After difficult calls, take a break. Your wellbeing matters.',
    ],
  },
  {
    icon: 'ban' as const,
    title: 'No Off-Platform Contact',
    color: '#A78BFA',
    points: [
      'Never share or accept personal contact details — phone numbers, Telegram, Instagram, WhatsApp.',
      'If a user asks to "continue the call outside", politely decline: "I\'m only available through the app."',
      'Off-platform contact is the #1 reason accounts are permanently banned — it\'s not worth it.',
      'LonelyApp protects both your privacy and theirs. The platform is the safe channel.',
      'Any earnings from off-platform calls are also unprotected — you could get scammed with no recourse.',
      'Report users who persistently pressure you for outside contact. You\'ll be protected, they\'ll be banned.',
    ],
  },
];

const HostTrainingScreen = () => {
  const route = useRoute<RouteType>();
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();

  const moduleIndex = route.params?.moduleIndex ?? 0;
  const module = MODULES[moduleIndex];
  const isLast = moduleIndex === MODULES.length - 1;

  const [acknowledged, setAcknowledged] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    if (!isLast) {
      navigation.push('HostTraining', { moduleIndex: moduleIndex + 1 });
      return;
    }

    setLoading(true);
    try {
      await hostApi.completeTraining();
      dispatch(updateHostProfile({ trainingCompleted: true }));
      navigation.reset({ index: 0, routes: [{ name: 'HostPendingApproval' }] });
    } catch {
      navigation.reset({ index: 0, routes: [{ name: 'HostPendingApproval' }] });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient colors={['#0A0520', COLORS.bg]} style={StyleSheet.absoluteFillObject} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.moduleBadge}>
          <Text style={styles.moduleBadgeText}>Module {moduleIndex + 1} of {MODULES.length}</Text>
        </View>
        <View style={styles.progressRow}>
          {MODULES.map((_, i) => (
            <View
              key={i}
              style={[styles.progressBar, { backgroundColor: i <= moduleIndex ? TEAL : COLORS.border }]}
            />
          ))}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Module Icon */}
        <LinearGradient
          colors={[module.color, module.color + '88']}
          style={styles.iconGrad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name={module.icon} size={36} color="#fff" />
        </LinearGradient>

        <Text style={styles.title}>{module.title}</Text>

        {/* Points */}
        <View style={styles.pointsList}>
          {module.points.map((point, i) => (
            <View key={i} style={styles.pointItem}>
              <View style={[styles.pointDot, { backgroundColor: module.color }]} />
              <Text style={styles.pointText}>{point}</Text>
            </View>
          ))}
        </View>

        {/* Acknowledge */}
        <TouchableOpacity
          style={[styles.ackBtn, acknowledged && styles.ackBtnActive]}
          onPress={() => setAcknowledged(v => !v)}
          activeOpacity={0.8}
        >
          <Ionicons
            name={acknowledged ? 'checkbox' : 'square-outline'}
            size={22}
            color={acknowledged ? TEAL : COLORS.textMuted}
          />
          <Text style={[styles.ackText, acknowledged && styles.ackTextActive]}>
            I understand and will follow these guidelines
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextBtn, (!acknowledged || loading) && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!acknowledged || loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.nextBtnText}>
                {isLast ? 'Complete Training' : 'Next Module'}
              </Text>
              <Ionicons name={isLast ? 'checkmark-circle' : 'arrow-forward'} size={20} color="#fff" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16 },
  moduleBadge: {
    backgroundColor: 'rgba(67,198,172,0.15)', borderRadius: 20, paddingHorizontal: 14,
    paddingVertical: 6, alignSelf: 'flex-start', marginBottom: 14,
    borderWidth: 1, borderColor: 'rgba(67,198,172,0.3)',
  },
  moduleBadgeText: { color: TEAL, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  progressRow: { flexDirection: 'row', gap: 6 },
  progressBar: { flex: 1, height: 4, borderRadius: 2 },

  content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 32 },
  iconGrad: {
    width: 76, height: 76, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', marginBottom: 22,
  },
  title: {
    fontSize: 26, fontWeight: '800', color: COLORS.textPrimary,
    letterSpacing: -0.5, marginBottom: 28,
  },

  pointsList: { gap: 16, marginBottom: 32 },
  pointItem: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  pointDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6, flexShrink: 0 },
  pointText: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22, flex: 1 },

  ackBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16,
    backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.border,
  },
  ackBtnActive: { borderColor: TEAL, backgroundColor: 'rgba(67,198,172,0.08)' },
  ackText: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '600', flex: 1 },
  ackTextActive: { color: TEAL },

  footer: { paddingHorizontal: 20, paddingBottom: 44, paddingTop: 12 },
  nextBtn: {
    backgroundColor: TEAL, borderRadius: 16, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  nextBtnDisabled: { opacity: 0.45 },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});

export default HostTrainingScreen;
