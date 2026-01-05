import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';
import { AuthProvider, useAuth } from '../context/AuthContext';

// Force Light Theme
const theme = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: '#6200ee',
        secondary: '#03dac6',
        background: '#ffffff',
    },
};

// Component to handle global routing logic based on auth state
function MainLayout() {
    const { session, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === '(auth)';

        if (!session && !inAuthGroup) {
            // If user is not signed in and not in the auth group, redirect to login
            router.replace('/(auth)/login');
        }
    }, [session, isLoading, segments]);

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(admin)" />
            <Stack.Screen name="(client)" />
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <PaperProvider theme={theme}>
            <AuthProvider>
                <MainLayout />
            </AuthProvider>
        </PaperProvider>
    );
}
