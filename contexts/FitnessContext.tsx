import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import type {
  DailyStats,
  UserProfile,
  WorkoutSession,
  WeeklyProgress,
  Achievement,
} from '../types/fitness';
import { EXERCISES } from '../mocks/exercise';
import { getTodayString, computeWeeklyProgress, getLastNDays } from '../utils/fitness';
import { saveItem, loadItem, STORAGE_KEYS } from '../utils/storage';

// ─── Seed / Default Data ─────────────────────────────────────────────────────

const DEFAULT_PROFILE: UserProfile = {
  id: 'user-1',
  name: 'Alex Johnson',
  age: 28,
  height: 175,
  weight: 72,
  goalWeight: 68,
  fitnessLevel: 'intermediate',
  weeklyGoal: 4,
  dailyStepGoal: 10000,
};

const generateStats = (): DailyStats[] =>
  getLastNDays(7).map((date) => ({
    date,
    steps: 6000 + Math.floor(Math.random() * 7000),
    caloriesBurned: 1400 + Math.floor(Math.random() * 800),
    caloriesGoal: 2200,
    activeMinutes: 30 + Math.floor(Math.random() * 60),
    heartRate: 65 + Math.floor(Math.random() * 20),
    distance: parseFloat((4 + Math.random() * 6).toFixed(2)),
    waterIntake: 1400 + Math.floor(Math.random() * 600),
    waterGoal: 2500,
    sleepHours: parseFloat((6 + Math.random() * 3).toFixed(1)),
  }));

const generateSessions = (): WorkoutSession[] =>
  getLastNDays(7)
    .slice(0, 5)
    .map((date, i) => ({
      id: `session-${i}`,
      date,
      exercises: EXERCISES.slice(i % 3, (i % 3) + 2),
      totalCalories: 200 + Math.floor(Math.random() * 400),
      totalDuration: 30 + Math.floor(Math.random() * 45),
      completed: true,
      mood: (['great', 'good', 'okay'] as const)[i % 3],
    }));

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: 'ach-1', title: 'First Steps', description: 'Complete your first workout', iconName: 'emoji-events', isUnlocked: true, unlockedAt: getLastNDays(7)[0] },
  { id: 'ach-2', title: 'Week Warrior', description: 'Work out 5 days in a row', iconName: 'local-fire-department', isUnlocked: true, unlockedAt: getLastNDays(3)[0] },
  { id: 'ach-3', title: 'Calorie Crusher', description: 'Burn 2000 calories in a week', iconName: 'whatshot', isUnlocked: false },
  { id: 'ach-4', title: 'Distance King', description: 'Run 50 km total', iconName: 'directions-run', isUnlocked: false },
  { id: 'ach-5', title: 'Iron Will', description: 'Complete 20 strength sessions', iconName: 'fitness-center', isUnlocked: false },
  { id: 'ach-6', title: 'Hydration Hero', description: 'Hit water goal 7 days straight', iconName: 'water-drop', isUnlocked: true, unlockedAt: getTodayString() },
];

// ─── Context Shape ────────────────────────────────────────────────────────────

interface FitnessContextType {
  profile: UserProfile;
  dailyStats: DailyStats[];
  todayStats: DailyStats;
  workoutSessions: WorkoutSession[];
  weeklyProgress: WeeklyProgress;
  achievements: Achievement[];
  isLoading: boolean;              // true while reading from storage
  updateProfile: (updates: Partial<UserProfile>) => void;
  logWater: (ml: number) => void;
  completeWorkout: (session: Omit<WorkoutSession, 'id'>) => void;
}

const FitnessContext = createContext<FitnessContextType | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function FitnessProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [workoutSessions, setWorkoutSessions] = useState<WorkoutSession[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(DEFAULT_ACHIEVEMENTS);

  // ── Load persisted data on first mount ──────────────────────────────────────
  useEffect(() => {
    async function hydrate() {
      try {
        const [savedProfile, savedStats, savedSessions, savedAchievements] =
          await Promise.all([
            loadItem<UserProfile>(STORAGE_KEYS.PROFILE),
            loadItem<DailyStats[]>(STORAGE_KEYS.DAILY_STATS),
            loadItem<WorkoutSession[]>(STORAGE_KEYS.WORKOUT_SESSIONS),
            loadItem<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS),
          ]);

        // Use saved data if it exists, otherwise use generated seed data
        setProfile(savedProfile ?? DEFAULT_PROFILE);
        setDailyStats(savedStats ?? generateStats());
        setWorkoutSessions(savedSessions ?? generateSessions());
        setAchievements(savedAchievements ?? DEFAULT_ACHIEVEMENTS);
      } catch (e) {
        // Storage failed — fall back to defaults (app still works offline)
        setDailyStats(generateStats());
        setWorkoutSessions(generateSessions());
      } finally {
        setIsLoading(false);
      }
    }

    hydrate();
  }, []);

  // ── Derived state ────────────────────────────────────────────────────────────
  const todayStats =
    dailyStats.find((d) => d.date === getTodayString()) ??
    dailyStats[dailyStats.length - 1] ?? {
      date: getTodayString(),
      steps: 0,
      caloriesBurned: 0,
      caloriesGoal: 2200,
      activeMinutes: 0,
      heartRate: 0,
      distance: 0,
      waterIntake: 0,
      waterGoal: 2500,
      sleepHours: 0,
    };

  const weeklyProgress = computeWeeklyProgress(workoutSessions, dailyStats);

  // ── Actions (update state + persist immediately) ──────────────────────────

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...updates };
      saveItem(STORAGE_KEYS.PROFILE, next);   // persist to device
      return next;
    });
  }, []);

  const logWater = useCallback((ml: number) => {
    setDailyStats((prev) => {
      const next = prev.map((d) =>
        d.date === getTodayString()
          ? { ...d, waterIntake: Math.min(d.waterIntake + ml, d.waterGoal + 500) }
          : d
      );
      saveItem(STORAGE_KEYS.DAILY_STATS, next); // persist to device
      return next;
    });
  }, []);

  const completeWorkout = useCallback(
    (session: Omit<WorkoutSession, 'id'>) => {
      const newSession: WorkoutSession = {
        ...session,
        id: `session-${Date.now()}`,
      };

      setWorkoutSessions((prev) => {
        const next = [newSession, ...prev];
        saveItem(STORAGE_KEYS.WORKOUT_SESSIONS, next); // persist to device
        return next;
      });

      setDailyStats((prev) => {
        const next = prev.map((d) =>
          d.date === getTodayString()
            ? {
              ...d,
              caloriesBurned: d.caloriesBurned + session.totalCalories,
              activeMinutes: d.activeMinutes + session.totalDuration,
            }
            : d
        );
        saveItem(STORAGE_KEYS.DAILY_STATS, next); // persist to device
        return next;
      });

      // Unlock "First Steps" achievement on first ever completed workout
      setAchievements((prev) => {
        const hasCompleted = prev.find((a) => a.id === 'ach-1')?.isUnlocked;
        if (hasCompleted) return prev;
        const next = prev.map((a) =>
          a.id === 'ach-1' ? { ...a, isUnlocked: true, unlockedAt: getTodayString() } : a
        );
        saveItem(STORAGE_KEYS.ACHIEVEMENTS, next);
        return next;
      });
    },
    []
  );

  return (
    <FitnessContext.Provider
      value={{
        profile,
        dailyStats,
        todayStats,
        workoutSessions,
        weeklyProgress,
        achievements,
        isLoading,
        updateProfile,
        logWater,
        completeWorkout,
      }}
    >
      {children}
    </FitnessContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useFitness(): FitnessContextType {
  const ctx = useContext(FitnessContext);
  if (!ctx) throw new Error('useFitness must be used within FitnessProvider');
  return ctx;
}
