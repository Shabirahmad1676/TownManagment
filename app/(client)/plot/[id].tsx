import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, Alert } from 'react-native'
import { Text, Button, Card, ActivityIndicator, RadioButton, Modal, Portal, useTheme } from 'react-native-paper'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { supabase } from '../../../lib/supabase'
import { useAuth } from '../../../context/auth'

type Plot = {
    id: string
    plot_number: string
    town_name: string
    size_marla: number
    total_price: number
    status: string
}

export default function PlotDetailsScreen() {
    const { id } = useLocalSearchParams()
    const { user } = useAuth()
    const [plot, setPlot] = useState<Plot | null>(null)
    const [loading, setLoading] = useState(true)
    const [paymentPlan, setPaymentPlan] = useState('cash')
    const [submitting, setSubmitting] = useState(false)
    const [visible, setVisible] = useState(false)
    const theme = useTheme()
    const router = useRouter()

    useEffect(() => {
        const fetchPlot = async () => {
            const { data, error } = await supabase
                .from('plots')
                .select('*')
                .eq('id', id)
                .single()

            if (error) console.error(error)
            else setPlot(data)
            setLoading(false)
        }
        if (id) fetchPlot()
    }, [id])

    const handleBuyRequest = async () => {
        if (!user || !plot) return
        setSubmitting(true)

        // 1. Check if already requested? (Optional, skipping for Sprint 1 simplicity)

        // 2. Insert Request
        const { error } = await supabase
            .from('purchase_requests')
            .insert({
                client_id: user.id,
                plot_id: plot.id,
                payment_plan: paymentPlan,
                status: 'Pending'
            })

        if (error) {
            Alert.alert('Error', error.message)
            setSubmitting(false)
        } else {
            setSubmitting(false)
            setVisible(false)
            Alert.alert('Success', 'Request sent to Admin for approval.', [
                { text: 'OK', onPress: () => router.replace('/(client)/(tabs)/home') }
            ])
        }
    }

    const showModal = () => setVisible(true)
    const hideModal = () => setVisible(false)

    if (loading) return <View style={styles.center}><ActivityIndicator /></View>
    if (!plot) return <View style={styles.center}><Text>Plot not found</Text></View>

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.primary }}>{plot.plot_number}</Text>
                    <Text variant="titleMedium" style={{ color: theme.colors.secondary, marginBottom: 16 }}>{plot.town_name}</Text>

                    <Text variant="bodyLarge">Size: {plot.size_marla} Marla</Text>
                    <Text variant="headlineSmall" style={{ marginTop: 8, fontWeight: 'bold' }}>PKR {Number(plot.total_price).toLocaleString()}</Text>

                    <Button
                        mode="contained"
                        onPress={showModal}
                        style={{ marginTop: 24 }}
                        contentStyle={{ height: 50 }}
                    >
                        Request to Buy
                    </Button>
                </Card.Content>
            </Card>

            <Portal>
                <Modal visible={visible} onDismiss={hideModal} contentContainerStyle={styles.modal}>
                    <Text variant="titleLarge" style={{ marginBottom: 16, textAlign: 'center' }}>Select Payment Plan</Text>

                    <RadioButton.Group onValueChange={newValue => setPaymentPlan(newValue)} value={paymentPlan}>
                        <View style={styles.radioRow}>
                            <RadioButton value="cash" />
                            <Text>Cash Payment (Full)</Text>
                        </View>
                        <View style={styles.radioRow}>
                            <RadioButton value="installment_6_months" />
                            <Text>6 Months Installments</Text>
                        </View>
                        <View style={styles.radioRow}>
                            <RadioButton value="installment_12_months" />
                            <Text>12 Months Installments</Text>
                        </View>
                    </RadioButton.Group>

                    <Button
                        mode="contained"
                        onPress={handleBuyRequest}
                        loading={submitting}
                        disabled={submitting}
                        style={{ marginTop: 20 }}
                    >
                        Confirm Request
                    </Button>
                </Modal>
            </Portal>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: '#F0FDFA',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    card: {
        padding: 8,
        backgroundColor: 'white'
    },
    modal: {
        backgroundColor: 'white',
        padding: 20,
        margin: 20,
        borderRadius: 8
    },
    radioRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 4
    }
})
