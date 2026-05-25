// ─── Workout & Exercise Types ──────────────────────────────────────────────

export type ExerciseCategory =
  | 'cardio'
  | 'strength'
  | 'flexibility'
  | 'hiit'
  | 'yoga';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  duration: number;      // minutes
  calories: number;
  sets?: number;
  reps?: number;
  weight?: number;       // kg
  iconName: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export interface WorkoutSession {
  id: string;
  date: string;          // ISO string
  exercises: Exercise[];
  totalCalories: number;
  totalDuration: number; // minutes
  completed: boolean;
  mood?: 'great' | 'good' | 'okay' | 'bad';
}

// ─── Daily Stats ────────────────────────────────────────────────────────────

export interface DailyStats {
  date: string;          // YYYY-MM-DD
  steps: number;
  caloriesBurned: number;
  caloriesGoal: number;
  activeMinutes: number;
  heartRate: number;     // avg bpm
  distance: number;      // km
  waterIntake: number;   // ml
  waterGoal: number;
  sleepHours: number;
}

// ─── User Profile ───────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  height: number;   // cm
  weight: number;   // kg
  goalWeight: number;
  avatarUrl?: string;
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced';
  weeklyGoal: number; // workout sessions per week
  dailyStepGoal: number;
}

// ─── Progress ───────────────────────────────────────────────────────────────

export interface WeeklyProgress {
  weekStart: string;   // YYYY-MM-DD
  totalCalories: number;
  totalSteps: number;
  workoutCount: number;
  avgHeartRate: number;
  weightRecorded: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlockedAt?: string;
  isUnlocked: boolean;
}
