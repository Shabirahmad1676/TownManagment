import { Stack } from 'expo-router';
import { Button } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
    const { signOut } = useAuth();

    return (
        <Stack screenOptions={{
            headerRight: () => <Button onPress={signOut}>Logout</Button>,
        }}>
            <Stack.Screen name="dashboard" options={{ title: 'Admin Dashboard' }} />
        </Stack>
    );
}
