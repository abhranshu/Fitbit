import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useFitness } from '../../../contexts/FitnessContext';
import { Colors } from '../../../constant/colors';
import { EXERCISES } from '../../../mocks/exercise';
import type { Exercise, ExerciseCategory } from '../../../types/fitness';
import { formatDuration, getTodayString } from '../../../utils/fitness';

const CATEGORIES: { key: ExerciseCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'cardio', label: 'Cardio' },
  { key: 'strength', label: 'Strength' },
  { key: 'hiit', label: 'HIIT' },
  { key: 'yoga', label: 'Yoga' },
  { key: 'flexibility', label: 'Flex' },
];

const DIFFICULTY_COLOR = {
  beginner: Colors.accent,
  intermediate: Colors.warning,
  advanced: Colors.danger,
};

const CATEGORY_COLORS: Record<ExerciseCategory, string> = {
  cardio: Colors.primary,
  strength: Colors.warning,
  hiit: Colors.danger,
  yoga: Colors.gradientPurple[0],
  flexibility: Colors.accent,
};

function ExerciseCard({
  exercise,
  isSelected,
  onPress,
}: {
  exercise: Exercise;
  isSelected: boolean;
  onPress: () => void;
}) {
  const catColor = CATEGORY_COLORS[exercise.category];
  return (
    <TouchableOpacity
      style={[styles.exerciseCard, isSelected && styles.exerciseCardSelected]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {isSelected && (
        <View style={styles.selectedBadge}>
          <MaterialIcons name="check-circle" size={20} color={Colors.primary} />
        </View>
      )}
      <View style={[styles.exerciseIconBg, { backgroundColor: `${catColor}20` }]}>
        <MaterialIcons name={exercise.iconName as any} size={28} color={catColor} />
      </View>
      <View style={styles.exerciseInfo}>
        <Text style={styles.exerciseName}>{exercise.name}</Text>
        <Text style={styles.exerciseDesc} numberOfLines={1}>
          {exercise.description}
        </Text>
        <View style={styles.exerciseMeta}>
          <View style={[styles.diffBadge, { backgroundColor: `${DIFFICULTY_COLOR[exercise.difficulty]}20` }]}>
            <Text style={[styles.diffText, { color: DIFFICULTY_COLOR[exercise.difficulty] }]}>
              {exercise.difficulty}
            </Text>
          </View>
          <Text style={styles.exerciseMetaText}>
            {formatDuration(exercise.duration)}
          </Text>
          <Text style={styles.exerciseMetaText}>·</Text>
          <Text style={styles.exerciseMetaText}>{exercise.calories} kcal</Text>
          {exercise.sets && (
            <>
              <Text style={styles.exerciseMetaText}>·</Text>
              <Text style={styles.exerciseMetaText}>
                {exercise.sets}×{exercise.reps}
              </Text>
            </>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function WorkoutScreen() {
  const { completeWorkout } = useFitness();
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filtered =
    selectedCategory === 'all'
      ? EXERCISES
      : EXERCISES.filter((e) => e.category === selectedCategory);

  const toggleExercise = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const startWorkout = () => {
    if (selectedIds.size === 0) {
      Alert.alert('Select Exercises', 'Pick at least one exercise to start your workout.');
      return;
    }
    const exercises = EXERCISES.filter((e) => selectedIds.has(e.id));
    const totalCalories = exercises.reduce((s, e) => s + e.calories, 0);
    const totalDuration = exercises.reduce((s, e) => s + e.duration, 0);

    Alert.alert(
      'Workout Complete! 🎉',
      `You burned ${totalCalories} kcal in ${formatDuration(totalDuration)}. Great job!`,
      [
        {
          text: 'Save',
          onPress: () => {
            completeWorkout({
              date: getTodayString(),
              exercises,
              totalCalories,
              totalDuration,
              completed: true,
              mood: 'great',
            });
            setSelectedIds(new Set());
          },
        },
        { text: 'Discard', style: 'destructive', onPress: () => setSelectedIds(new Set()) },
      ]
    );
  };

  const selectedCalories = EXERCISES.filter((e) => selectedIds.has(e.id)).reduce(
    (s, e) => s + e.calories,
    0
  );
  const selectedDuration = EXERCISES.filter((e) => selectedIds.has(e.id)).reduce(
    (s, e) => s + e.duration,
    0
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Workout</Text>
        <Text style={styles.headerSub}>Choose your exercises</Text>
      </View>

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillsRow}
        style={styles.pillsScroll}
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.key;
          return (
            <TouchableOpacity
              key={cat.key}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setSelectedCategory(cat.key as any)}
              activeOpacity={0.8}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Exercise List */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((ex) => (
          <ExerciseCard
            key={ex.id}
            exercise={ex}
            isSelected={selectedIds.has(ex.id)}
            onPress={() => toggleExercise(ex.id)}
          />
        ))}
        <View style={{ height: selectedIds.size > 0 ? 100 : 20 }} />
      </ScrollView>

      {/* Start Button */}
      {selectedIds.size > 0 && (
        <View style={styles.startContainer}>
          <View style={styles.startSummary}>
            <Text style={styles.startSummaryText}>
              {selectedIds.size} exercises · {formatDuration(selectedDuration)} · {selectedCalories} kcal
            </Text>
          </View>
          <TouchableOpacity onPress={startWorkout} activeOpacity={0.85}>
            <LinearGradient
              colors={Colors.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.startBtn}
            >
              <MaterialIcons name="play-arrow" size={24} color="#fff" />
              <Text style={styles.startBtnText}>Start Workout</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  headerTitle: { color: Colors.textPrimary, fontSize: 28, fontWeight: '900' },
  headerSub: { color: Colors.textSecondary, fontSize: 14, marginTop: 2 },

  pillsScroll: { flexGrow: 0, marginBottom: 4 },
  pillsRow: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600' },
  pillTextActive: { color: '#fff' },

  list: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingTop: 8 },

  exerciseCard: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 14,
    position: 'relative',
  },
  exerciseCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(0,176,255,0.08)',
  },
  selectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  exerciseIconBg: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseInfo: { flex: 1 },
  exerciseName: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  exerciseDesc: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginBottom: 8,
  },
  exerciseMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  diffBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  diffText: { fontSize: 10, fontWeight: '700', textTransform: 'capitalize' },
  exerciseMetaText: { color: Colors.textMuted, fontSize: 12 },

  startContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: Colors.tabBackground,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    gap: 8,
  },
  startSummary: { alignItems: 'center' },
  startSummaryText: { color: Colors.textSecondary, fontSize: 12 },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingVertical: 16,
    gap: 8,
  },
  startBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
