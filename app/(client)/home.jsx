import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { Card, Text, ProgressBar, MD3Colors, ActivityIndicator, Divider, DataTable, Button, IconButton } from 'react-native-paper';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function ClientHome() {
    const { session } = useAuth();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [plots, setPlots] = useState([]);
    const [stats, setStats] = useState({ totalPaid: 0, totalPrice: 0, progress: 0 });

    useEffect(() => {
        if (session) fetchData();
    }, [session]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // 1. Get My Plots
            const { data: myPlots, error: plotsError } = await supabase
                .from('plots')
                .select('*, profiles(full_name, cnic)')
                .eq('owner_id', session?.user.id);

            if (plotsError) throw plotsError;

            // 2. Installments
            const { data: installments } = await supabase.from('installments').select('*');

            // 3. Payments (History)
            const { data: payments } = await supabase.from('payments').select('*');

            // Process Logic
            let tPrice = 0;
            let tPaid = 0;

            const plotsData = myPlots.map(p => {
                const plotPayments = payments?.filter(pay => pay.plot_id === p.id) || [];
                const paidForPlot = plotPayments.reduce((acc, curr) => acc + (curr.amount || 0), 0);
                const plotInstallments = installments?.filter(i => i.plot_id === p.id) || [];

                tPrice += (p.total_price || 0);
                tPaid += paidForPlot;

                return {
                    ...p,
                    paidAmount: paidForPlot,
                    remaining: (p.total_price || 0) - paidForPlot,
                    installments: plotInstallments,
                    paymentHistory: plotPayments.sort((a, b) => new Date(b.date) - new Date(a.date)) // Sort newest first
                };
            });

            setPlots(plotsData);
            setStats({
                totalPaid: tPaid,
                totalPrice: tPrice,
                progress: tPrice > 0 ? (tPaid / tPrice) : 0
            });

        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const generateReceipt = async (payment, plot) => {
        const html = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 20px; text-align: center; }
            .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
            .title { font-size: 24px; font-weight: bold; color: #4a148c; }
            .details { text-align: left; margin: 20px 0; border: 1px solid #ddd; padding: 15px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 10px; }
            .label { font-weight: bold; }
            .total { font-size: 20px; font-weight: bold; color: green; margin-top: 20px; }
            .footer { margin-top: 40px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">SMART TOWN MANAGEMENT</div>
            <div>Payment Receipt</div>
          </div>
          
          <div class="details">
            <div class="row">
              <span class="label">Date:</span>
              <span>${new Date(payment.date).toLocaleDateString()}</span>
            </div>
            <div class="row">
              <span class="label">Receipt #:</span>
              <span>${payment.receipt_number || payment.id.slice(0, 8).toUpperCase()}</span>
            </div>
            <div class="row">
              <span class="label">Plot:</span>
              <span>${plot.plot_number} (${plot.size})</span>
            </div>
            <div class="row">
              <span class="label">Customer:</span>
              <span>${plot.profiles?.full_name || 'N/A'}</span>
            </div>
            <div class="row">
              <span class="label">Transaction ID:</span>
              <span>${payment.id}</span>
            </div>
          </div>

          <div class="total">
            AMOUNT PAID: PKR ${payment.amount?.toLocaleString()}
          </div>

          <div class="footer">
            <p>Thank you for your payment.</p>
            <p>This is a computer-generated receipt.</p>
          </div>
        </body>
      </html>
    `;

        try {
            const { uri } = await Print.printToFileAsync({ html });
            await Sharing.shareAsync(uri);
        } catch (error) {
            Alert.alert('Error', 'Could not generate receipt: ' + error.message);
        }
    };

    if (loading && !refreshing) return <View style={styles.center}><ActivityIndicator /></View>;

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <View style={styles.header}>
                <Card style={styles.summaryCard}>
                    <Card.Content>
                        <View style={styles.row}>
                            <Text variant="bodyLarge">Total Paid</Text>
                            <Text variant="titleMedium" style={{ color: 'green' }}>PKR {stats.totalPaid.toLocaleString()}</Text>
                        </View>
                        <ProgressBar progress={stats.progress} color={MD3Colors.primary50} style={{ height: 10, borderRadius: 5, marginTop: 5 }} />
                    </Card.Content>
                </Card>
            </View>

            <Text variant="titleMedium" style={styles.sectionTitle}>My Plots & Installments</Text>

            {plots.length === 0 ? (
                <Text style={{ textAlign: 'center', marginTop: 20 }}>No plots assigned.</Text>
            ) : (
                plots.map((plot) => (
                    <Card key={plot.id} style={styles.plotCard}>
                        <Card.Title
                            title={`Plot #${plot.plot_number}`}
                            subtitle={`${plot.size} • ${plot.status}`}
                        />
                        <Card.Content>
                            <Text>Price: {plot.total_price?.toLocaleString()}</Text>
                            <Text style={{ color: 'red', marginBottom: 10 }}>Remaining: {plot.remaining?.toLocaleString()}</Text>

                            <Divider />
                            <Text variant="titleSmall" style={{ marginTop: 10 }}>Payment History</Text>

                            {plot.paymentHistory.length === 0 ? (
                                <Text style={{ color: 'gray', fontStyle: 'italic', marginBottom: 10 }}>No payments yet.</Text>
                            ) : (
                                <DataTable>
                                    <DataTable.Header>
                                        <DataTable.Title>Date</DataTable.Title>
                                        <DataTable.Title numeric>Amount</DataTable.Title>
                                        <DataTable.Title numeric>Receipt</DataTable.Title>
                                    </DataTable.Header>

                                    {plot.paymentHistory.map((pay) => (
                                        <DataTable.Row key={pay.id}>
                                            <DataTable.Cell>{new Date(pay.date).toLocaleDateString()}</DataTable.Cell>
                                            <DataTable.Cell numeric>{pay.amount?.toLocaleString()}</DataTable.Cell>
                                            <DataTable.Cell numeric>
                                                <IconButton
                                                    icon="file-document-outline"
                                                    size={20}
                                                    onPress={() => generateReceipt(pay, plot)}
                                                />
                                            </DataTable.Cell>
                                        </DataTable.Row>
                                    ))}
                                </DataTable>
                            )}

                            <Divider style={{ marginVertical: 10 }} />

                            <Text variant="titleSmall">Installment Plan</Text>
                            {plot.installments.length === 0 ? (
                                <Text style={{ color: 'gray', fontStyle: 'italic' }}>No plan active.</Text>
                            ) : (
                                <DataTable>
                                    <DataTable.Header>
                                        <DataTable.Title>Title</DataTable.Title>
                                        <DataTable.Title>Due</DataTable.Title>
                                        <DataTable.Title numeric>Status</DataTable.Title>
                                    </DataTable.Header>
                                    {plot.installments.map(ins => (
                                        <DataTable.Row key={ins.id}>
                                            <DataTable.Cell>{ins.title}</DataTable.Cell>
                                            <DataTable.Cell>{new Date(ins.due_date).toLocaleDateString()}</DataTable.Cell>
                                            <DataTable.Cell numeric>
                                                <Text style={{ color: ins.status === 'Overdue' ? 'red' : 'black' }}>{ins.status}</Text>
                                            </DataTable.Cell>
                                        </DataTable.Row>
                                    ))}
                                </DataTable>
                            )}
                        </Card.Content>
                    </Card>
                ))
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5', padding: 15, marginBottom: 42 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { marginBottom: 20 },
    summaryCard: { backgroundColor: 'white' },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
    sectionTitle: { marginBottom: 10, fontWeight: 'bold' },
    plotCard: { marginBottom: 15, backgroundColor: 'white' }
});
