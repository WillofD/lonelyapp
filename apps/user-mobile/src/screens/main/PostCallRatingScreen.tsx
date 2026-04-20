import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ActivityIndicator, Alert, SafeAreaView, Image, ScrollView,
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootNavigator';
import { callsApi } from '../../services/api/calls.api';

type Props = StackScreenProps<RootStackParamList, 'PostCallRating'>;

const PINK = '#FF6B9D';
const TAGS = ['Great voice', 'Friendly', 'Funny', 'Good listener', 'Interesting'];

const PostCallRatingScreen = ({ route, navigation }: Props) => {
  const { callId, agentName, agentImage, duration, totalCharge, remainingBalance } = route.params;
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Rate the call', 'Please select a star rating before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      await callsApi.rateCall(callId, rating, review || undefined, selectedTags.length ? selectedTags : undefined);
      navigation.popToTop();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not submit rating.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = () => navigation.popToTop();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Call summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Call Ended</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{formatDuration(duration)}</Text>
              <Text style={styles.summaryLabel}>Duration</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>₹{totalCharge.toFixed(2)}</Text>
              <Text style={styles.summaryLabel}>Charged</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>₹{remainingBalance.toFixed(2)}</Text>
              <Text style={styles.summaryLabel}>Balance</Text>
            </View>
          </View>
        </View>

        {/* Agent info */}
        <View style={styles.agentRow}>
          {agentImage
            ? <Image source={{ uri: agentImage }} style={styles.agentAvatar} />
            : (
              <View style={styles.agentInitial}>
                <Text style={styles.agentInitialText}>{agentName.charAt(0)}</Text>
              </View>
            )
          }
          <Text style={styles.agentName}>{agentName}</Text>
        </View>

        <Text style={styles.rateTitle}>How was your call?</Text>

        {/* Star rating */}
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map(star => (
            <TouchableOpacity key={star} onPress={() => setRating(star)} style={styles.starBtn}>
              <Text style={[styles.star, star <= rating && styles.starFilled]}>★</Text>
            </TouchableOpacity>
          ))}
        </View>
        {rating > 0 && (
          <Text style={styles.ratingLabel}>
            {['', 'Poor 😕', 'Fair 😐', 'Good 🙂', 'Great 😊', 'Amazing! 🤩'][rating]}
          </Text>
        )}

        {/* Tags */}
        {rating >= 4 && (
          <>
            <Text style={styles.tagsTitle}>What did you like?</Text>
            <View style={styles.tagsRow}>
              {TAGS.map(tag => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.tag, selectedTags.includes(tag) && styles.tagActive]}
                  onPress={() => toggleTag(tag)}
                >
                  <Text style={[styles.tagText, selectedTags.includes(tag) && styles.tagTextActive]}>{tag}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* Written review */}
        <TextInput
          style={styles.reviewInput}
          placeholder={`Share your experience with ${agentName}... (optional)`}
          placeholderTextColor="#9CA3AF"
          multiline
          numberOfLines={3}
          value={review}
          onChangeText={setReview}
          maxLength={300}
        />

        {/* Actions */}
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
          {submitting
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.submitText}>Submit Rating</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity style={styles.skipBtn} onPress={handleSkip} disabled={submitting}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { padding: 20, paddingBottom: 40 },

  summaryCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  summaryTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', textAlign: 'center', marginBottom: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 20, fontWeight: '700', color: '#1F2937' },
  summaryLabel: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  summaryDivider: { width: 1, height: 40, backgroundColor: '#E5E7EB' },

  agentRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, justifyContent: 'center' },
  agentAvatar: { width: 52, height: 52, borderRadius: 26, marginRight: 12 },
  agentInitial: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: PINK,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  agentInitialText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  agentName: { fontSize: 18, fontWeight: '700', color: '#1F2937' },

  rateTitle: { fontSize: 20, fontWeight: '700', color: '#1F2937', textAlign: 'center', marginBottom: 16 },

  starsRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 8, gap: 8 },
  starBtn: { padding: 4 },
  star: { fontSize: 44, color: '#E5E7EB' },
  starFilled: { color: '#F59E0B' },
  ratingLabel: { textAlign: 'center', fontSize: 16, color: '#374151', marginBottom: 20 },

  tagsTitle: { fontSize: 15, fontWeight: '600', color: '#374151', marginBottom: 10 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  tag: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#fff',
  },
  tagActive: { borderColor: PINK, backgroundColor: '#FFF0F5' },
  tagText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  tagTextActive: { color: PINK, fontWeight: '600' },

  reviewInput: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14,
    fontSize: 14, color: '#1F2937', minHeight: 90, textAlignVertical: 'top',
    borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 24,
  },

  submitBtn: {
    backgroundColor: PINK, borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', marginBottom: 12,
    shadowColor: PINK, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  skipBtn: { alignItems: 'center', paddingVertical: 10 },
  skipText: { color: '#9CA3AF', fontSize: 15 },
});

export default PostCallRatingScreen;
