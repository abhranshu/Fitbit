import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { FitnessProvider, useFitness } from '../contexts/FitnessContext';
import { Colors } from '../constant/colors';

// ─── Loading Gate ─────────────────────────────────────────────────────────────
// Shows a spinner while AsyncStorage data loads. Once ready, renders the app.

function AppGate() {
    const { isLoading } = useFitness();

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
    );
}

// ─── Root Layout ──────────────────────────────────────────────────────────────

export default function RootLayout() {
    return (
        <FitnessProvider>
            <StatusBar style="light" />
            <AppGate />
        </FitnessProvider>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        backgroundColor: Colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
