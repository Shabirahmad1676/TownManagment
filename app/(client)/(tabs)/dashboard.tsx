import React, { useEffect, useState } from 'react'
import { View, FlatList, StyleSheet, RefreshControl, Alert } from 'react-native'
import { Card, Text, Button, ProgressBar, useTheme, ActivityIndicator, Divider, IconButton } from 'react-native-paper'
import { supabase } from '../../../lib/supabase'
import { useAuth } from '../../../context/auth'
import { useRouter } from 'expo-router'

type MyPlot = {
    id: string
    plot_number: string
    town_name: string
    size_marla: number
    total_price: number
    paid_amount: number
    installments: any[]
}

export default function DashboardScreen() {
    const { user, signOut } = useAuth()
    const [myPlots, setMyPlots] = useState<MyPlot[]>([])
    const [loading, setLoading] = useState(true)
    const theme = useTheme()
    const router = useRouter()

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await signOut()
                        router.replace('/(auth)/login')
                    }
                }
            ]
        )
    }

    const fetchData = async () => {
        if (!user) return
        setLoading(true)

        const { data: plots, error } = await supabase
            .from('plots')
            .select(`
                *,
                plot_installments (
                    id, 
                    amount, 
                    status, 
                    due_date
                )
            `)
            .eq('owner_id', user.id)
            .eq('status', 'Sold')

        if (error) {
            console.error(error)
        } else {
            const processed = plots?.map((plot: any) => {
                const totalPaid = plot.plot_installments
                    .filter((i: any) => i.status === 'Paid')
                    .reduce((sum: number, i: any) => sum + Number(i.amount), 0)

                return {
                    ...plot,
                    paid_amount: totalPaid,
                    installments: plot.plot_installments
                }
            })
            setMyPlots(processed || [])
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchData()
    }, [user])

    const renderItem = ({ item }: { item: MyPlot }) => {
        const progress = item.total_price > 0 ? item.paid_amount / item.total_price : 0
        const percent = Math.round(progress * 100)

        const pending = item.installments
            ?.filter((i: any) => i.status === 'Pending' || i.status === 'Overdue')
            .sort((a: any, b: any) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())

        const nextDue = pending?.[0]

        return (
            <Card style={styles.card}>
                <Card.Content>
                    <View style={styles.row}>
                        <Text variant="titleLarge" style={{ fontWeight: 'bold' }}>{item.plot_number}</Text>
                        <Text variant="labelLarge" style={{ color: theme.colors.secondary }}>{item.town_name}</Text>
                    </View>

                    <Divider style={{ marginVertical: 12 }} />

                    <View style={styles.statRow}>
                        <Text>Total Price</Text>
                        <Text style={{ fontWeight: 'bold' }}>{Number(item.total_price).toLocaleString()}</Text>
                    </View>
                    <View style={styles.statRow}>
                        <Text>Paid So Far</Text>
                        <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>{item.paid_amount.toLocaleString()}</Text>
                    </View>

                    <View style={{ marginTop: 12 }}>
                        <View style={styles.row}>
                            <Text variant="bodySmall">Payment Progress</Text>
                            <Text variant="bodySmall">{percent}%</Text>
                        </View>
                        <ProgressBar progress={progress} color={theme.colors.primary} style={{ height: 8, borderRadius: 4, marginTop: 4 }} />
                    </View>

                    {nextDue && (
                        <View style={[styles.dueBox, nextDue.status === 'Overdue' && { backgroundColor: '#FEF2F2', borderColor: '#FCA5A5' }]}>
                            <Text variant="labelMedium" style={{ color: nextDue.status === 'Overdue' ? 'red' : '#525252' }}>
                                Next Due: {new Date(nextDue.due_date).toLocaleDateString()}
                            </Text>
                            <Text variant="titleMedium" style={{ fontWeight: 'bold', color: nextDue.status === 'Overdue' ? 'red' : 'black' }}>
                                PKR {Number(nextDue.amount).toLocaleString()}
                            </Text>
                            <Text variant="bodySmall" style={{ color: nextDue.status === 'Overdue' ? 'red' : 'gray' }}>
                                {nextDue.status}
                            </Text>
                        </View>
                    )}
                </Card.Content>
            </Card>
        )
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text variant="headlineMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>My Dashboard</Text>
                <IconButton
                    icon="logout"
                    size={24}
                    iconColor={theme.colors.error}
                    onPress={handleLogout}
                />
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" />
                </View>
            ) : (
                <FlatList
                    data={myPlots}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Text>You don't own any plots yet.</Text>
                        </View>
                    }
                />
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F0FDFA',
        padding: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        marginTop: 20
    },
    list: {
        paddingBottom: 20,
    },
    card: {
        marginBottom: 16,
        backgroundColor: 'white'
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    statRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50
    },
    dueBox: {
        marginTop: 16,
        backgroundColor: '#F3F4F6',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB'
    }
})
