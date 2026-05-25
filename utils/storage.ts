/**
 * storage.ts
 * A typed wrapper around AsyncStorage for offline-first persistence.
 * All data lives on-device — no internet needed.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Storage Keys ─────────────────────────────────────────────────────────────

export const STORAGE_KEYS = {
    PROFILE: '@fitbit/profile',
    DAILY_STATS: '@fitbit/daily_stats',
    WORKOUT_SESSIONS: '@fitbit/workout_sessions',
    ACHIEVEMENTS: '@fitbit/achievements',
} as const;

// ─── Generic Save / Load ──────────────────────────────────────────────────────

/**
 * Save any serializable value under a key.
 * Silently fails if storage is unavailable (graceful degradation).
 */
export async function saveItem<T>(key: string, value: T): Promise<void> {
    try {
        const json = JSON.stringify(value);
        await AsyncStorage.setItem(key, json);
    } catch (error) {
        console.warn(`[Storage] Failed to save "${key}":`, error);
    }
}

/**
 * Load a value by key. Returns `null` if not found or on error.
 */
export async function loadItem<T>(key: string): Promise<T | null> {
    try {
        const json = await AsyncStorage.getItem(key);
        if (json === null) return null;
        return JSON.parse(json) as T;
    } catch (error) {
        console.warn(`[Storage] Failed to load "${key}":`, error);
        return null;
    }
}

/**
 * Remove a specific key from storage.
 */
export async function removeItem(key: string): Promise<void> {
    try {
        await AsyncStorage.removeItem(key);
    } catch (error) {
        console.warn(`[Storage] Failed to remove "${key}":`, error);
    }
}

/**
 * Wipe ALL app data from storage (useful for "Reset" / logout).
 */
export async function clearAllData(): Promise<void> {
    try {
        await Promise.all(Object.values(STORAGE_KEYS).map((k) => AsyncStorage.removeItem(k)));
        console.log('[Storage] All data cleared.');
    } catch (error) {
        console.warn('[Storage] Failed to clear data:', error);
    }
}
