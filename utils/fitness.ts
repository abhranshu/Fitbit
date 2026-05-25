import type { DailyStats, WorkoutSession, WeeklyProgress } from '../types/fitness';

// ─── Date Helpers ────────────────────────────────────────────────────────────

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function getTodayString(): string {
  return formatDate(new Date());
}

export function getLastNDays(n: number): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(formatDate(d));
  }
  return days;
}

export function formatDisplayDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

// ─── Stat Calculations ────────────────────────────────────────────────────────

export function calculateBMI(weight: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return parseFloat((weight / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function calculateCaloriesProgress(
  burned: number,
  goal: number
): number {
  return Math.min(Math.round((burned / goal) * 100), 100);
}

export function calculateStepProgress(
  steps: number,
  goal: number
): number {
  return Math.min(Math.round((steps / goal) * 100), 100);
}

// ─── Weekly Summary ────────────────────────────────────────────────────────

export function computeWeeklyProgress(
  sessions: WorkoutSession[],
  stats: DailyStats[]
): WeeklyProgress {
  const weekStart = getLastNDays(7)[0];
  const totalCalories = sessions.reduce((s, w) => s + w.totalCalories, 0);
  const totalSteps = stats.reduce((s, d) => s + d.steps, 0);
  const avgHeartRate =
    stats.length > 0
      ? Math.round(stats.reduce((s, d) => s + d.heartRate, 0) / stats.length)
      : 0;

  return {
    weekStart,
    totalCalories,
    totalSteps,
    workoutCount: sessions.filter((w) => w.completed).length,
    avgHeartRate,
    weightRecorded: 0,
  };
}

// ─── Format Helpers ────────────────────────────────────────────────────────

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function formatSteps(steps: number): string {
  return steps >= 1000 ? `${(steps / 1000).toFixed(1)}k` : String(steps);
}

export function formatCalories(cal: number): string {
  return cal >= 1000 ? `${(cal / 1000).toFixed(1)}k` : String(cal);
}

export function formatDistance(km: number): string {
  return `${km.toFixed(2)} km`;
}

export function formatWater(ml: number): string {
  return ml >= 1000 ? `${(ml / 1000).toFixed(1)} L` : `${ml} ml`;
}
