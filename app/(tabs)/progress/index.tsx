import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useFitness } from '../../../contexts/FitnessContext';
import { Colors } from '../../../constant/colors';
import {
  formatCalories,
  formatSteps,
  formatDisplayDate,
  calculateCaloriesProgress,
  calculateStepProgress,
} from '../../../utils/fitness';
import type { Achievement, DailyStats } from '../../../types/fitness';

const { width } = Dimensions.get('window');
const BAR_MAX_HEIGHT = 100;

// ─── Bar Chart ────────────────────────────────────────────────────────────────

function WeekBarChart({ stats, metric }: { stats: DailyStats[]; metric: 'steps' | 'calories' }) {
  const values = stats.map((d) =>
    metric === 'steps' ? d.steps : d.caloriesBurned
  );
  const max = Math.max(...values, 1);

  return (
    <View style={styles.barChart}>
      {stats.map((d, i) => {
        const pct = values[i] / max;
        const day = new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' });
        return (
          <View key={d.date} style={styles.barWrapper}>
            <View style={styles.barBg}>
              <LinearGradient
                colors={metric === 'steps' ? Colors.gradientPrimary : Colors.gradientEnergy}
                start={{ x: 0, y: 1 }}
                end={{ x: 0, y: 0 }}
                style={[styles.barFill, { height: `${Math.max(pct * 100, 4)}%` }]}
              />
            </View>
            <Text style={styles.barDay}>{day}</Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Weekly Summary Cards ─────────────────────────────────────────────────────

function SummaryCard({
  icon,
  color,
  title,
  value,
  sub,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  title: string;
  value: string;
  sub: string;
}) {
  return (
    <View style={styles.summaryCard}>
      <View style={[styles.summaryIcon, { backgroundColor: `${color}20` }]}>
        <MaterialIcons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryTitle}>{title}</Text>
      <Text style={styles.summarySub}>{sub}</Text>
    </View>
  );
}

// ─── Achievement Card ─────────────────────────────────────────────────────────

function AchievementCard({ achievement }: { achievement: Achievement }) {
  return (
    <View style={[styles.achCard, !achievement.isUnlocked && styles.achCardLocked]}>
      <View
        style={[
          styles.achIcon,
          {
            backgroundColor: achievement.isUnlocked
              ? 'rgba(255,176,32,0.2)'
              : Colors.surfaceAlt,
          },
        ]}
      >
        <MaterialIcons
          name={achievement.iconName as any}
          size={24}
          color={achievement.isUnlocked ? Colors.warning : Colors.textMuted}
        />
      </View>
      <View style={styles.achInfo}>
        <Text style={[styles.achTitle, !achievement.isUnlocked && { color: Colors.textMuted }]}>
          {achievement.title}
        </Text>
        <Text style={styles.achDesc}>{achievement.description}</Text>
        {achievement.unlockedAt && (
          <Text style={styles.achDate}>
            Unlocked {formatDisplayDate(achievement.unlockedAt)}
          </Text>
        )}
      </View>
      {achievement.isUnlocked ? (
        <MaterialIcons name="emoji-events" size={20} color={Colors.warning} />
      ) : (
        <MaterialIcons name="lock" size={18} color={Colors.textMuted} />
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function ProgressScreen() {
  const { dailyStats, weeklyProgress, achievements, profile } = useFitness();
  const [metric, setMetric] = useState<'steps' | 'calories'>('steps');

  const totalStepsPct = calculateStepProgress(
    weeklyProgress.totalSteps,
    profile.dailyStepGoal * 7
  );
  const totalCalPct = calculateCaloriesProgress(
    weeklyProgress.totalCalories,
    2200 * 7
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Progress</Text>
          <Text style={styles.headerSub}>7-day overview</Text>
        </View>

        {/* Weekly Summary Grid */}
        <View style={styles.summaryGrid}>
          <SummaryCard
            icon="fitness-center"
            color={Colors.primary}
            title="Workouts"
            value={String(weeklyProgress.workoutCount)}
            sub={`of ${profile.weeklyGoal} goal`}
          />
          <SummaryCard
            icon="local-fire-department"
            color={Colors.warning}
            title="Calories"
            value={formatCalories(weeklyProgress.totalCalories)}
            sub="this week"
          />
          <SummaryCard
            icon="directions-walk"
            color={Colors.accent}
            title="Steps"
            value={formatSteps(weeklyProgress.totalSteps)}
            sub="this week"
          />
          <SummaryCard
            icon="favorite"
            color={Colors.danger}
            title="Avg HR"
            value={`${weeklyProgress.avgHeartRate}`}
            sub="bpm"
          />
        </View>

        {/* Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.sectionTitle}>Weekly Activity</Text>
            <View style={styles.chartToggle}>
              <TouchableOpacity
                style={[styles.toggleBtn, metric === 'steps' && styles.toggleBtnActive]}
                onPress={() => setMetric('steps')}
              >
                <Text style={[styles.toggleText, metric === 'steps' && styles.toggleTextActive]}>
                  Steps
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, metric === 'calories' && styles.toggleBtnActive]}
                onPress={() => setMetric('calories')}
              >
                <Text style={[styles.toggleText, metric === 'calories' && styles.toggleTextActive]}>
                  Calories
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <WeekBarChart stats={dailyStats} metric={metric} />
        </View>

        {/* Goal Progress */}
        <Text style={styles.sectionTitle}>Weekly Goals</Text>
        <View style={styles.goalCard}>
          <View style={styles.goalRow}>
            <Text style={styles.goalLabel}>Steps Goal</Text>
            <Text style={styles.goalValue}>{totalStepsPct}%</Text>
          </View>
          <View style={styles.progressBg}>
            <LinearGradient
              colors={Colors.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${totalStepsPct}%` }]}
            />
          </View>
          <View style={[styles.goalRow, { marginTop: 16 }]}>
            <Text style={styles.goalLabel}>Calories Goal</Text>
            <Text style={styles.goalValue}>{totalCalPct}%</Text>
          </View>
          <View style={styles.progressBg}>
            <LinearGradient
              colors={Colors.gradientEnergy}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${totalCalPct}%` }]}
            />
          </View>
          <View style={[styles.goalRow, { marginTop: 16 }]}>
            <Text style={styles.goalLabel}>Workouts Goal</Text>
            <Text style={styles.goalValue}>
              {Math.round((weeklyProgress.workoutCount / profile.weeklyGoal) * 100)}%
            </Text>
          </View>
          <View style={styles.progressBg}>
            <LinearGradient
              colors={['#7B5CF0', '#00B0FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(
                    Math.round((weeklyProgress.workoutCount / profile.weeklyGoal) * 100),
                    100
                  )}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Achievements */}
        <Text style={styles.sectionTitle}>Achievements</Text>
        {achievements.map((a) => (
          <AchievementCard key={a.id} achievement={a} />
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 24 },

  header: { paddingTop: 16, marginBottom: 16 },
  headerTitle: { color: Colors.textPrimary, fontSize: 28, fontWeight: '900' },
  headerSub: { color: Colors.textSecondary, fontSize: 14, marginTop: 2 },

  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    width: (width - 44) / 2,
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  summaryValue: { color: Colors.textPrimary, fontSize: 22, fontWeight: '900', marginBottom: 2 },
  summaryTitle: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600' },
  summarySub: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },

  chartCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  chartToggle: { flexDirection: 'row', gap: 4 },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
  },
  toggleBtnActive: { backgroundColor: Colors.primary },
  toggleText: { color: Colors.textMuted, fontSize: 12, fontWeight: '600' },
  toggleTextActive: { color: '#fff' },

  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: BAR_MAX_HEIGHT + 24,
    gap: 6,
  },
  barWrapper: { flex: 1, alignItems: 'center', gap: 4 },
  barBg: {
    width: '100%',
    height: BAR_MAX_HEIGHT,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 6,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: { width: '100%', borderRadius: 6 },
  barDay: { color: Colors.textMuted, fontSize: 10, fontWeight: '600' },

  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },

  goalCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  goalLabel: { color: Colors.textSecondary, fontSize: 14, fontWeight: '600' },
  goalValue: { color: Colors.textPrimary, fontSize: 14, fontWeight: '700' },
  progressBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.cardBorder,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4 },

  achCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 14,
  },
  achCardLocked: { opacity: 0.55 },
  achIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achInfo: { flex: 1 },
  achTitle: { color: Colors.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 2 },
  achDesc: { color: Colors.textSecondary, fontSize: 12 },
  achDate: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
});
