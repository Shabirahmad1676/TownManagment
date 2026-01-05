import { Tabs } from 'expo-router';
import { Button, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

export default function ClientLayout() {
    const { signOut } = useAuth();
    const theme = useTheme();

    return (
        <Tabs screenOptions={{
            headerRight: () => <Button onPress={signOut}>Logout</Button>,
            tabBarActiveTintColor: theme.colors.primary,
        }}>
            <Tabs.Screen
                name="home"
                options={{
                    title: 'My Town',
                    tabBarLabel: 'My Plots',
                    tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="home" size={size} color={color} />
                }}
            />
            <Tabs.Screen
                name="buy"
                options={{
                    title: 'Buy Plots',
                    tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="sign-real-estate" size={size} color={color} />
                }}
            />
        </Tabs>
    );
}
