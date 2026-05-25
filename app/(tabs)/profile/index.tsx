import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useFitness } from '../../../contexts/FitnessContext';
import { Colors } from '../../../constant/colors';
import { calculateBMI, getBMICategory } from '../../../utils/fitness';

function StatRow({
  icon,
  label,
  value,
  color,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View style={styles.statRow}>
      <View style={[styles.statIcon, { backgroundColor: `${color ?? Colors.primary}20` }]}>
        <MaterialIcons name={icon} size={18} color={color ?? Colors.primary} />
      </View>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function SettingRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.settingRow} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.settingLeft}>
        <MaterialIcons name={icon} size={20} color={Colors.textSecondary} />
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <View style={styles.settingRight}>
        {value && <Text style={styles.settingValue}>{value}</Text>}
        <MaterialIcons name="chevron-right" size={20} color={Colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { profile, updateProfile, logWater } = useFitness();
  const [editing, setEditing] = useState(false);
  const [tempWeight, setTempWeight] = useState(String(profile.weight));
  const [tempName, setTempName] = useState(profile.name);

  const bmi = calculateBMI(profile.weight, profile.height);
  const bmiCategory = getBMICategory(bmi);
  const bmiColor =
    bmi < 18.5 ? Colors.primary : bmi < 25 ? Colors.accent : bmi < 30 ? Colors.warning : Colors.danger;

  const weightToGoal = parseFloat((profile.weight - profile.goalWeight).toFixed(1));

  const saveEdits = () => {
    const w = parseFloat(tempWeight);
    if (!isNaN(w) && w > 0) {
      updateProfile({ weight: w, name: tempName });
    }
    setEditing(false);
  };

  const handleLogWater = (ml: number) => {
    logWater(ml);
    Alert.alert('Water Logged! 💧', `Added ${ml}ml to your daily intake.`);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <LinearGradient colors={['#1A1A2E', '#161622']} style={styles.profileCard}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLetterLarge}>{profile.name[0].toUpperCase()}</Text>
          </View>
          {editing ? (
            <TextInput
              style={styles.nameInput}
              value={tempName}
              onChangeText={setTempName}
              autoFocus
              selectTextOnFocus
            />
          ) : (
            <Text style={styles.profileName}>{profile.name}</Text>
          )}
          <Text style={styles.profileSub}>
            {profile.fitnessLevel.charAt(0).toUpperCase() + profile.fitnessLevel.slice(1)} Athlete
          </Text>
          <View style={styles.profileBadges}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{profile.age} yrs</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{profile.height} cm</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{profile.weight} kg</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={editing ? saveEdits : () => setEditing(true)}
          >
            <MaterialIcons name={editing ? 'check' : 'edit'} size={16} color={Colors.primary} />
            <Text style={styles.editBtnText}>{editing ? 'Save' : 'Edit Profile'}</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* BMI Card */}
        <View style={styles.bmiCard}>
          <View>
            <Text style={styles.cardLabel}>Body Mass Index</Text>
            <Text style={[styles.bmiValue, { color: bmiColor }]}>{bmi}</Text>
            <Text style={[styles.bmiCategory, { color: bmiColor }]}>{bmiCategory}</Text>
          </View>
          <View style={styles.bmiGoalBox}>
            <Text style={styles.cardLabel}>Goal Weight</Text>
            <Text style={styles.bmiGoalValue}>{profile.goalWeight} kg</Text>
            <Text style={[styles.bmiGoalDiff, { color: weightToGoal > 0 ? Colors.danger : Colors.accent }]}>
              {weightToGoal > 0 ? `${weightToGoal}kg to lose` : 'Goal reached! 🎉'}
            </Text>
          </View>
        </View>

        {/* Weight Edit (when editing) */}
        {editing && (
          <View style={styles.editCard}>
            <Text style={styles.editCardLabel}>Update Weight (kg)</Text>
            <TextInput
              style={styles.weightInput}
              value={tempWeight}
              onChangeText={setTempWeight}
              keyboardType="decimal-pad"
              placeholder="Enter weight"
              placeholderTextColor={Colors.textMuted}
            />
          </View>
        )}

        {/* Body Stats */}
        <Text style={styles.sectionTitle}>Body Stats</Text>
        <View style={styles.statsCard}>
          <StatRow icon="height" label="Height" value={`${profile.height} cm`} color={Colors.primary} />
          <View style={styles.divider} />
          <StatRow icon="monitor-weight" label="Weight" value={`${profile.weight} kg`} color={Colors.accent} />
          <View style={styles.divider} />
          <StatRow icon="flag" label="Goal Weight" value={`${profile.goalWeight} kg`} color={Colors.warning} />
          <View style={styles.divider} />
          <StatRow icon="speed" label="BMI" value={`${bmi} — ${bmiCategory}`} color={bmiColor} />
          <View style={styles.divider} />
          <StatRow
            icon="directions-walk"
            label="Daily Step Goal"
            value={`${profile.dailyStepGoal.toLocaleString()} steps`}
            color={Colors.primary}
          />
        </View>

        {/* Quick Water Log */}
        <Text style={styles.sectionTitle}>Log Water</Text>
        <View style={styles.waterRow}>
          {[150, 250, 350, 500].map((ml) => (
            <TouchableOpacity key={ml} style={styles.waterBtn} onPress={() => handleLogWater(ml)} activeOpacity={0.8}>
              <LinearGradient colors={Colors.gradientPrimary} style={styles.waterBtnGrad}>
                <MaterialIcons name="water-drop" size={16} color="#fff" />
                <Text style={styles.waterBtnText}>{ml}ml</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        {/* Fitness Goals */}
        <Text style={styles.sectionTitle}>My Goals</Text>
        <View style={styles.statsCard}>
          <SettingRow
            icon="fitness-center"
            label="Weekly Workouts"
            value={`${profile.weeklyGoal} sessions`}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="bolt"
            label="Fitness Level"
            value={profile.fitnessLevel.charAt(0).toUpperCase() + profile.fitnessLevel.slice(1)}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="directions-walk"
            label="Daily Steps Goal"
            value={`${profile.dailyStepGoal.toLocaleString()}`}
          />
        </View>

        {/* Settings */}
        <Text style={styles.sectionTitle}>Settings</Text>
        <View style={styles.statsCard}>
          <SettingRow icon="notifications" label="Notifications" onPress={() => Alert.alert('Notifications', 'Coming soon!')} />
          <View style={styles.divider} />
          <SettingRow icon="privacy-tip" label="Privacy" onPress={() => Alert.alert('Privacy', 'Coming soon!')} />
          <View style={styles.divider} />
          <SettingRow icon="help" label="Help & Support" onPress={() => Alert.alert('Support', 'Coming soon!')} />
          <View style={styles.divider} />
          <SettingRow icon="info" label="About Fitbit App" value="v1.0.0" />
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 24 },

  // Profile Card
  profileCard: {
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarLetterLarge: { color: '#fff', fontSize: 32, fontWeight: '900' },
  profileName: { color: Colors.textPrimary, fontSize: 22, fontWeight: '800', marginBottom: 4 },
  nameInput: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    borderBottomWidth: 1,
    borderColor: Colors.primary,
    marginBottom: 4,
    minWidth: 200,
    textAlign: 'center',
  },
  profileSub: { color: Colors.textSecondary, fontSize: 14, marginBottom: 12 },
  profileBadges: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(0,176,255,0.15)',
  },
  badgeText: { color: Colors.primary, fontSize: 12, fontWeight: '700' },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  editBtnText: { color: Colors.primary, fontSize: 13, fontWeight: '700' },

  // BMI
  bmiCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  cardLabel: { color: Colors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 6 },
  bmiValue: { fontSize: 36, fontWeight: '900' },
  bmiCategory: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  bmiGoalBox: { alignItems: 'flex-end' },
  bmiGoalValue: { color: Colors.textPrimary, fontSize: 24, fontWeight: '900', marginBottom: 4 },
  bmiGoalDiff: { fontSize: 12, fontWeight: '700' },

  // Edit card
  editCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  editCardLabel: { color: Colors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 8 },
  weightInput: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    borderBottomWidth: 1,
    borderColor: Colors.cardBorder,
    paddingVertical: 4,
  },

  // Stats
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
    marginTop: 8,
  },
  statsCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: { flex: 1, color: Colors.textSecondary, fontSize: 14, fontWeight: '500' },
  statValue: { color: Colors.textPrimary, fontSize: 14, fontWeight: '700' },
  divider: { height: 1, backgroundColor: Colors.cardBorder, marginHorizontal: 16 },

  // Water
  waterRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  waterBtn: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  waterBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 4,
    borderRadius: 12,
  },
  waterBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Settings
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingLabel: { color: Colors.textPrimary, fontSize: 15, fontWeight: '500' },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  settingValue: { color: Colors.textMuted, fontSize: 13 },
});
