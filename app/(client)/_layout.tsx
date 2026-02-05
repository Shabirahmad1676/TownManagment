import { Tabs } from 'expo-router'
import { MaterialCommunityIcons } from '@expo/vector-icons'

export default function ClientLayout() {
    return (
        <Tabs screenOptions={{ tabBarActiveTintColor: '#0F766E' }}>
            <Tabs.Screen
                name="(tabs)/home"
                options={{
                    headerShown: false,
                    title: 'Browse',
                    tabBarIcon: ({ color }) => <MaterialCommunityIcons name="map-search" size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="(tabs)/dashboard"
                options={{
                    headerShown: false,
                    title: 'My Dashboard',
                    tabBarIcon: ({ color }) => <MaterialCommunityIcons name="view-dashboard" size={24} color={color} />,
                }}
            />
            {/* Hide internal detail screens if they are in this group, or move them out */}
        </Tabs>
    )
}
