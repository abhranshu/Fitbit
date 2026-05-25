import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useFitness } from '../../../contexts/FitnessContext';
import { Colors } from '../../../constant/colors';
import {
  formatSteps,
  formatCalories,
  formatDistance,
  formatWater,
  formatDisplayDate,
  getTodayString,
  calculateCaloriesProgress,
  calculateStepProgress,
} from '../../../utils/fitness';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

// ─── Sub-Components ───────────────────────────────────────────────────────────

function GreetingHeader({ name }: { name: string }) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <View style={styles.headerContainer}>
      <View>
        <Text style={styles.greetingText}>{greeting},</Text>
        <Text style={styles.nameText}>{name} 👋</Text>
      </View>
      <View style={styles.avatarCircle}>
        <Text style={styles.avatarLetter}>{name[0].toUpperCase()}</Text>
      </View>
    </View>
  );
}



function CaloriesCard({ burned, goal }: { burned: number; goal: number }) {
  const pct = calculateCaloriesProgress(burned, goal);
  return (
    <LinearGradient colors={['#1E1E2E', '#161622']} style={styles.caloriesCard}>
      <View style={styles.caloriesTop}>
        <View>
          <Text style={styles.cardLabel}>Calories Burned</Text>
          <Text style={styles.cardValueLarge}>{formatCalories(burned)}</Text>
          <Text style={styles.cardSub}>of {formatCalories(goal)} kcal goal</Text>
        </View>
        <View style={styles.caloriesIcon}>
          <MaterialIcons name="local-fire-department" size={32} color={Colors.warning} />
        </View>
      </View>
      <View style={styles.progressBarBg}>
        <LinearGradient
          colors={Colors.gradientEnergy}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressBarFill, { width: `${pct}%` }]}
        />
      </View>
      <Text style={styles.progressPct}>{pct}% complete</Text>
    </LinearGradient>
  );
}

function StepsCard({ steps, goal }: { steps: number; goal: number }) {
  const pct = calculateStepProgress(steps, goal);
  return (
    <LinearGradient colors={['#1E1E2E', '#161622']} style={styles.caloriesCard}>
      <View style={styles.caloriesTop}>
        <View>
          <Text style={styles.cardLabel}>Steps Today</Text>
          <Text style={styles.cardValueLarge}>{formatSteps(steps)}</Text>
          <Text style={styles.cardSub}>of {formatSteps(goal)} goal</Text>
        </View>
        <View style={[styles.caloriesIcon, { backgroundColor: 'rgba(0,229,160,0.15)' }]}>
          <MaterialIcons name="directions-walk" size={32} color={Colors.accent} />
        </View>
      </View>
      <View style={styles.progressBarBg}>
        <LinearGradient
          colors={Colors.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressBarFill, { width: `${pct}%` }]}
        />
      </View>
      <Text style={styles.progressPct}>{pct}% of daily goal</Text>
    </LinearGradient>
  );
}

interface StatMiniCardProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  label: string;
  value: string;
}

function StatMiniCard({ icon, color, label, value }: StatMiniCardProps) {
  return (
    <View style={[styles.miniCard, { width: CARD_WIDTH }]}>
      <View style={[styles.miniCardIcon, { backgroundColor: `${color}20` }]}>
        <MaterialIcons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.miniCardValue}>{value}</Text>
      <Text style={styles.miniCardLabel}>{label}</Text>
    </View>
  );
}

function RecentWorkoutCard({
  calories,
  duration,
  date,
}: {
  calories: number;
  duration: number;
  date: string;
}) {
  return (
    <View style={styles.recentWorkout}>
      <View style={styles.recentWorkoutLeft}>
        <View style={styles.recentWorkoutIcon}>
          <MaterialIcons name="fitness-center" size={20} color={Colors.primary} />
        </View>
        <View>
          <Text style={styles.recentWorkoutTitle}>Workout Session</Text>
          <Text style={styles.recentWorkoutDate}>{formatDisplayDate(date)}</Text>
        </View>
      </View>
      <View style={styles.recentWorkoutRight}>
        <Text style={styles.recentWorkoutCal}>{formatCalories(calories)} kcal</Text>
        <Text style={styles.recentWorkoutDur}>{duration}m</Text>
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function DashboardScreen() {
  const { profile, todayStats, workoutSessions } = useFitness();
  const recentSessions = workoutSessions.slice(0, 3);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <GreetingHeader name={profile.name} />

        {/* Date */}
        <Text style={styles.dateLabel}>{formatDisplayDate(getTodayString())}</Text>

        {/* Calories */}
        <CaloriesCard burned={todayStats.caloriesBurned} goal={todayStats.caloriesGoal} />

        {/* Steps */}
        <StepsCard steps={todayStats.steps} goal={profile.dailyStepGoal} />

        {/* Mini Stat Grid */}
        <Text style={styles.sectionTitle}>Today's Stats</Text>
        <View style={styles.miniGrid}>
          <StatMiniCard
            icon="favorite"
            color={Colors.danger}
            label="Heart Rate"
            value={`${todayStats.heartRate} bpm`}
          />
          <StatMiniCard
            icon="directions-run"
            color={Colors.primary}
            label="Distance"
            value={formatDistance(todayStats.distance)}
          />
          <StatMiniCard
            icon="water-drop"
            color={Colors.accent}
            label="Water"
            value={formatWater(todayStats.waterIntake)}
          />
          <StatMiniCard
            icon="bedtime"
            color={Colors.gradientPurple[0]}
            label="Sleep"
            value={`${todayStats.sleepHours}h`}
          />
        </View>

        {/* Recent Workouts */}
        <Text style={styles.sectionTitle}>Recent Workouts</Text>
        {recentSessions.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="fitness-center" size={40} color={Colors.textMuted} />
            <Text style={styles.emptyStateText}>No workouts yet. Start moving!</Text>
          </View>
        ) : (
          recentSessions.map((s) => (
            <RecentWorkoutCard
              key={s.id}
              calories={s.totalCalories}
              duration={s.totalDuration}
              date={s.date}
            />
          ))
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 24 },

  // Header
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 4,
  },
  greetingText: { color: Colors.textSecondary, fontSize: 14, fontWeight: '500' },
  nameText: { color: Colors.textPrimary, fontSize: 24, fontWeight: '800', marginTop: 2 },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { color: '#fff', fontSize: 20, fontWeight: '800' },

  dateLabel: {
    color: Colors.textMuted,
    fontSize: 13,
    marginBottom: 16,
    marginTop: 2,
  },

  // Calories / Steps card
  caloriesCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  caloriesTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  caloriesIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: 'rgba(255,176,32,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLabel: { color: Colors.textSecondary, fontSize: 13, fontWeight: '500', marginBottom: 4 },
  cardValueLarge: { color: Colors.textPrimary, fontSize: 34, fontWeight: '900' },
  cardSub: { color: Colors.textMuted, fontSize: 12, marginTop: 2 },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.cardBorder,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', borderRadius: 4 },
  progressPct: { color: Colors.textMuted, fontSize: 12, marginTop: 6, textAlign: 'right' },

  // Section
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
    marginTop: 8,
  },

  // Mini cards
  miniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 8,
  },
  miniCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  miniCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  miniCardValue: { color: Colors.textPrimary, fontSize: 18, fontWeight: '800', marginBottom: 2 },
  miniCardLabel: { color: Colors.textSecondary, fontSize: 12, fontWeight: '500' },

  // Recent workouts
  recentWorkout: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  recentWorkoutLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  recentWorkoutIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(0,176,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentWorkoutTitle: { color: Colors.textPrimary, fontSize: 15, fontWeight: '700' },
  recentWorkoutDate: { color: Colors.textSecondary, fontSize: 12, marginTop: 2 },
  recentWorkoutRight: { alignItems: 'flex-end' },
  recentWorkoutCal: { color: Colors.warning, fontSize: 14, fontWeight: '700' },
  recentWorkoutDur: { color: Colors.textMuted, fontSize: 12, marginTop: 2 },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  emptyStateText: { color: Colors.textMuted, fontSize: 14 },
});
