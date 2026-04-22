import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { hostApi } from '../../services/api/host.api';
import { COLORS } from '../../constants/theme';

const TEAL = COLORS.teal;

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOTS = [
  { id: 'morning', label: 'Morning', time: '6 AM – 12 PM' },
  { id: 'afternoon', label: 'Afternoon', time: '12 PM – 6 PM' },
  { id: 'evening', label: 'Evening', time: '6 PM – 11 PM' },
  { id: 'night', label: 'Night', time: '11 PM – 3 AM' },
];

type Schedule = Record<string, string[]>;

const HostAvailabilityScreen = () => {
  const navigation = useNavigation();
  const [schedule, setSchedule] = useState<Schedule>(() => {
    const init: Schedule = {};
    DAYS.forEach(d => { init[d] = []; });
    return init;
  });
  const [saving, setSaving] = useState(false);

  const toggle = (day: string, slot: string) => {
    setSchedule(prev => {
      const daySlots = prev[day] ?? [];
      return {
        ...prev,
        [day]: daySlots.includes(slot)
          ? daySlots.filter(s => s !== slot)
          : [...daySlots, slot],
      };
    });
  };

  const toggleDay = (day: string) => {
    setSchedule(prev => {
      const allSlots = SLOTS.map(s => s.id);
      const daySlots = prev[day] ?? [];
      const allSelected = allSlots.every(s => daySlots.includes(s));
      return { ...prev, [day]: allSelected ? [] : allSlots };
    });
  };

  const totalSlots = Object.values(schedule).reduce((sum, slots) => sum + slots.length, 0);

  const handleSave = async () => {
    if (totalSlots === 0) {
      Alert.alert('No Slots Selected', 'Please select at least one availability slot.');
      return;
    }
    setSaving(true);
    try {
      await hostApi.updateProfile({ availabilitySchedule: schedule });
      Alert.alert('Saved!', 'Your availability schedule has been updated.');
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Could not save schedule. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LinearGradient colors={['#071A14', COLORS.bg]} style={StyleSheet.absoluteFillObject} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Availability</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.sub}>
          Set when you're available to take calls. Users see your online status in real-time, but this helps the matching algorithm prioritize you during your preferred hours.
        </Text>

        {/* Peak tip */}
        <View style={styles.tipBox}>
          <Ionicons name="flash" size={16} color="#FFB347" />
          <Text style={styles.tipText}>
            Peak demand: <Text style={{ color: '#FFB347', fontWeight: '700' }}>8–11 PM weekdays</Text> and <Text style={{ color: '#FFB347', fontWeight: '700' }}>3–11 PM weekends</Text>
          </Text>
        </View>

        {/* Grid */}
        {DAYS.map(day => {
          const daySlots = schedule[day] ?? [];
          const allSelected = SLOTS.every(s => daySlots.includes(s.id));
          return (
            <View key={day} style={styles.dayBlock}>
              <TouchableOpacity style={styles.dayHeader} onPress={() => toggleDay(day)} activeOpacity={0.8}>
                <Text style={[styles.dayLabel, daySlots.length > 0 && styles.dayLabelActive]}>{day}</Text>
                <View style={[styles.selectAllBtn, allSelected && styles.selectAllBtnActive]}>
                  <Text style={[styles.selectAllText, allSelected && styles.selectAllTextActive]}>
                    {allSelected ? 'Clear all' : 'All day'}
                  </Text>
                </View>
              </TouchableOpacity>
              <View style={styles.slotRow}>
                {SLOTS.map(slot => {
                  const selected = daySlots.includes(slot.id);
                  return (
                    <TouchableOpacity
                      key={slot.id}
                      style={[styles.slotBtn, selected && styles.slotBtnActive]}
                      onPress={() => toggle(day, slot.id)}
                      activeOpacity={0.8}
                    >
                      {selected && (
                        <LinearGradient
                          colors={[TEAL, '#2A9B85']}
                          style={StyleSheet.absoluteFillObject}
                        />
                      )}
                      <Text style={[styles.slotLabel, selected && styles.slotLabelActive]}>{slot.label}</Text>
                      <Text style={[styles.slotTime, selected && styles.slotTimeActive]}>{slot.time}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}

        <Text style={styles.summary}>
          {totalSlots === 0 ? 'No slots selected' : `${totalSlots} slot${totalSlots !== 1 ? 's' : ''} selected across the week`}
        </Text>
      </ScrollView>

      {/* Save */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveBtn, saving && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.saveBtnText}>Save Schedule</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.surface2,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },

  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 },
  sub: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 20, marginBottom: 16 },

  tipBox: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: 'rgba(255,179,71,0.1)', borderRadius: 12, padding: 12,
    marginBottom: 24, borderWidth: 1, borderColor: 'rgba(255,179,71,0.2)',
  },
  tipText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 18, flex: 1 },

  dayBlock: { marginBottom: 16 },
  dayHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 8,
  },
  dayLabel: { fontSize: 15, fontWeight: '700', color: COLORS.textMuted },
  dayLabelActive: { color: COLORS.textPrimary },
  selectAllBtn: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10,
    backgroundColor: COLORS.surface2, borderWidth: 1, borderColor: COLORS.border,
  },
  selectAllBtnActive: { borderColor: TEAL, backgroundColor: 'rgba(67,198,172,0.1)' },
  selectAllText: { color: COLORS.textMuted, fontSize: 11, fontWeight: '700' },
  selectAllTextActive: { color: TEAL },

  slotRow: { flexDirection: 'row', gap: 8 },
  slotBtn: {
    flex: 1, borderRadius: 14, padding: 10, alignItems: 'center',
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    overflow: 'hidden', minHeight: 68, justifyContent: 'center',
  },
  slotBtnActive: { borderColor: 'transparent' },
  slotLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginBottom: 3 },
  slotLabelActive: { color: '#fff' },
  slotTime: { fontSize: 10, color: COLORS.textMuted },
  slotTimeActive: { color: 'rgba(255,255,255,0.75)' },

  summary: {
    color: COLORS.textMuted, fontSize: 13, textAlign: 'center',
    marginTop: 8, marginBottom: 16,
  },

  footer: { paddingHorizontal: 16, paddingBottom: 40, paddingTop: 12 },
  saveBtn: {
    backgroundColor: TEAL, borderRadius: 16, paddingVertical: 16,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});

export default HostAvailabilityScreen;
