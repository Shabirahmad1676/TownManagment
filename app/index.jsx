import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '../context/AuthContext';

export default function Index() {
    const { session, userRole, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === '(auth)';

        if (!session) {
            if (!inAuthGroup) {
                router.replace('/(auth)/login');
            }
        } else if (session) {
            if (userRole === 'admin') {
                router.replace('/(admin)/dashboard');
            } else if (userRole === 'client') {
                router.replace('/(client)/home');
            }
        }
    }, [session, userRole, isLoading, segments]);

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" />
        </View>
    );
}
