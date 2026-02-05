import { Slot, useRouter, useSegments } from 'expo-router'
import { useEffect } from 'react'
import { DefaultTheme, Provider as PaperProvider } from 'react-native-paper'
import { AuthProvider, useAuth } from '../context/auth'

function InitialLayout() {
    const { session, loading } = useAuth()
    const segments = useSegments()
    const router = useRouter()

    useEffect(() => {
        if (loading) return

        const inAuthGroup = segments[0] === '(auth)'

        // Simplification: If no session, go to login. If session, go to (client)/home
        // (Ignoring admin/manager specific logic for Mobile as mobile is for CLIENTS only per prompt)

        if (!session && !inAuthGroup) {
            router.replace('/(auth)/login')
        } else if (session && inAuthGroup) {
            router.replace('/(client)/(tabs)/home')
        }
    }, [session, loading, segments])

    return <Slot />
}

export default function RootLayout() {
    const theme = {
        ...DefaultTheme,
        colors: {
            ...DefaultTheme.colors,
            primary: '#0F766E', // Teal-700
            secondary: '#F59E0B', // Amber-500
        },
    }

    return (
        <AuthProvider>
            <PaperProvider theme={theme}>
                <InitialLayout />
            </PaperProvider>
        </AuthProvider>
    )
}
