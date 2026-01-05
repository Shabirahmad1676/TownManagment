import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SegmentedButtons, Appbar } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';
import RegisterClient from '../../components/admin/RegisterClient';
import ManagePlots from '../../components/admin/ManagePlots';
import AdminAnalytics from '../../components/admin/AdminAnalytics';

export default function AdminDashboard() {
    const { signOut } = useAuth();
    const [view, setView] = useState('analytics'); // Default to Analytics for "Senior Lead" view

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>


            <View style={{ padding: 10 }}>
                <SegmentedButtons
                    value={view}
                    onValueChange={setView}
                    buttons={[
                        { value: 'analytics', label: 'Stats' },
                        { value: 'plots', label: 'Plots' },
                        { value: 'register', label: 'Client' },
                    ]}
                />
            </View>

            <View style={{ flex: 1 }}>
                {view === 'analytics' && <AdminAnalytics />}
                {view === 'plots' && <ManagePlots />}
                {view === 'register' && <RegisterClient />}
            </View>
        </View>
    );
}
