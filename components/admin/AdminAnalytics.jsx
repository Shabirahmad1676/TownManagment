import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Dimensions, RefreshControl } from 'react-native';
import { Card, Text, ActivityIndicator, List, IconButton, Divider } from 'react-native-paper';
import { PieChart, LineChart } from 'react-native-chart-kit';
import { supabase } from '../../lib/supabase';
import { LinearGradient } from 'expo-linear-gradient';

const screenWidth = Dimensions.get("window").width;

export default function AdminAnalytics() {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        soldPlots: 0,
        availablePlots: 0,
        totalPlots: 0,
        recentPayments: []
    });

    const fetchAnalytics = useCallback(async () => {
        try {
            setLoading(true);
            // 1. Plot Stats
            const { data: plots } = await supabase.from('plots').select('status');
            const sold = plots?.filter(p => p.status === 'Sold').length || 0;
            const available = plots?.filter(p => p.status === 'Available').length || 0;

            // 2. Revenue Stats
            const { data: payments } = await supabase.from('payments').select('id, amount, date').order('date', { ascending: false });
            const totalRev = payments?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0;

            setStats({
                totalRevenue: totalRev,
                soldPlots: sold,
                availablePlots: available,
                totalPlots: (plots?.length || 0),
                recentPayments: payments?.slice(0, 5) || [],
                allPayments: payments || [] // Store all for chart
            });

        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchAnalytics();
    };

    // PROCESS CHART DATA
    const processChartData = () => {
        if (!stats.allPayments || stats.allPayments.length === 0) {
            return {
                labels: ["No Data"],
                datasets: [{ data: [0] }]
            };
        }

        // Group by Month (Last 6 Months)
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const today = new Date();
        let labels = [];
        let data = [];

        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthName = months[d.getMonth()];
            labels.push(monthName);

            // Filter payments for this month/year
            const monthlyTotal = stats.allPayments
                .filter(p => {
                    const pDate = new Date(p.date);
                    return pDate.getMonth() === d.getMonth() && pDate.getFullYear() === d.getFullYear();
                })
                .reduce((acc, curr) => acc + (curr.amount || 0), 0);

            data.push(monthlyTotal / 1000); // Store in 'k' (thousands)
        }

        return {
            labels,
            datasets: [{ data }]
        };
    };

    if (loading && !refreshing) return <ActivityIndicator style={{ marginTop: 50 }} />;

    const pieData = [
        { name: "Sold", population: stats.soldPlots, color: "#4CAF50", legendFontColor: "#7F7F7F", legendFontSize: 13 },
        { name: "Available", population: stats.availablePlots, color: "#FF9800", legendFontColor: "#7F7F7F", legendFontSize: 13 },
    ];

    const trendData = processChartData();

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <Text variant="headlineSmall" style={styles.headerTitle}>Overview</Text>

            {/* KPI CARDS */}
            <View style={styles.row}>
                <LinearGradient colors={['#6a11cb', '#2575fc']} style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>Total Revenue</Text>
                    <Text style={styles.kpiValue}>
                        PKR {stats.totalRevenue >= 1000000
                            ? `${(stats.totalRevenue / 1000000).toFixed(2)}M`
                            : stats.totalRevenue.toLocaleString()
                        }
                    </Text>
                    <IconButton icon="cash" iconColor="white" style={styles.kpiIcon} />
                </LinearGradient>

                <LinearGradient colors={['#11998e', '#38ef7d']} style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>Plots Sold</Text>
                    <Text style={styles.kpiValue}>{stats.soldPlots} / {stats.totalPlots}</Text>
                    <IconButton icon="home-city" iconColor="white" style={styles.kpiIcon} />
                </LinearGradient>
            </View>

            {/* CHARTS SECTION */}
            <Card style={styles.chartCard} mode="elevated">
                <Card.Title title="Sales Distribution" titleStyle={{ fontWeight: 'bold' }} />
                <View style={{ alignItems: 'center' }}>
                    <PieChart
                        data={pieData}
                        width={screenWidth - 60}
                        height={200}
                        chartConfig={{ color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` }}
                        accessor={"population"}
                        backgroundColor={"transparent"}
                        paddingLeft={"15"}
                        absolute
                    />
                </View>
            </Card>

            <Card style={styles.chartCard} mode="elevated">
                <Card.Title title="Revenue Trend (Last 6 Months)" titleStyle={{ fontWeight: 'bold' }} />
                <LineChart
                    data={trendData}
                    width={screenWidth - 60}
                    height={200}
                    yAxisSuffix="k"
                    chartConfig={{
                        backgroundColor: "#fff",
                        backgroundGradientFrom: "#fff",
                        backgroundGradientTo: "#fff",
                        color: (opacity = 1) => `rgba(98, 0, 238, ${opacity})`,
                        labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                        propsForDots: { r: "4", strokeWidth: "2", stroke: "#ffa726" }
                    }}
                    bezier
                    style={{ marginVertical: 8, borderRadius: 16 }}
                />
            </Card>

            {/* RECENT ACTIVITY */}
            <Text variant="titleMedium" style={styles.sectionHeader}>Recent Transactions</Text>
            <Card style={styles.listCard}>
                {stats.recentPayments.length === 0 ? (
                    <Text style={{ padding: 20, textAlign: 'center', color: 'gray' }}>No recent transactions</Text>
                ) : (
                    stats.recentPayments.map((pay, index) => (
                        <View key={pay.id || index}>
                            <List.Item
                                title={`PKR ${pay.amount.toLocaleString()}`}
                                description={new Date(pay.date).toDateString()}
                                left={props => <List.Icon {...props} icon="arrow-bottom-left" color="green" style={{ backgroundColor: '#e8f5e9', borderRadius: 20 }} />}
                            />
                            {index < stats.recentPayments.length - 1 && <Divider />}
                        </View>
                    ))
                )}
            </Card>

            <View style={{ height: 50 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa', padding: 15 },
    headerTitle: { marginBottom: 15, fontWeight: 'bold', color: '#333' },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    kpiCard: {
        width: '48%',
        padding: 15,
        borderRadius: 15,
        elevation: 4,
        position: 'relative',
        height: 120,
        justifyContent: 'center'
    },
    kpiLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, textTransform: 'uppercase', fontWeight: 'bold' },
    kpiValue: { color: 'white', fontSize: 22, fontWeight: 'bold', marginTop: 5 },
    kpiIcon: { position: 'absolute', top: 5, right: 5, opacity: 0.3 },
    chartCard: { marginBottom: 20, borderRadius: 15, backgroundColor: 'white', padding: 10 },
    sectionHeader: { marginBottom: 10, fontWeight: 'bold', color: '#555' },
    listCard: { borderRadius: 15, backgroundColor: 'white', overflow: 'hidden' }
});
