import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { DataTable, Portal, Modal, Text, TextInput, Button, ActivityIndicator, FAB, SegmentedButtons, IconButton, List } from 'react-native-paper';
import { supabase } from '../../lib/supabase';

export default function ManagePlots() {
    const [plots, setPlots] = useState([]);
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modals
    const [paymentModalVisible, setPaymentModalVisible] = useState(false);
    const [addPlotModalVisible, setAddPlotModalVisible] = useState(false);
    const [transferModalVisible, setTransferModalVisible] = useState(false);

    // Selected State
    const [selectedPlot, setSelectedPlot] = useState(null);

    // Form Data
    const [paymentAmount, setPaymentAmount] = useState('');

    // Add Plot Data
    const [newPlotNumber, setNewPlotNumber] = useState('');
    const [newPlotSize, setNewPlotSize] = useState('5 Marla');
    const [newPlotPrice, setNewPlotPrice] = useState('');

    // Transfer Data
    const [transferSearch, setTransferSearch] = useState('');
    const [selectedNewOwner, setSelectedNewOwner] = useState(null);

    useEffect(() => {
        fetchPlots();
    }, []);

    async function fetchPlots() {
        setLoading(true);
        const { data, error } = await supabase
            .from('plots')
            .select('*, profiles(full_name)')
            .order('plot_number');

        if (error) Alert.alert('Error', error.message);
        else setPlots(data || []);
        setLoading(false);
    }

    async function fetchClients() {
        // Only fetch clients when needed (for transfer)
        const { data } = await supabase.from('profiles').select('*').eq('role', 'client');
        setClients(data || []);
    }

    // --- ACTIONS ---

    async function handleAddPayment() {
        if (!selectedPlot || !paymentAmount) return;
        const { error } = await supabase.from('payments').insert({
            plot_id: selectedPlot.id,
            amount: parseFloat(paymentAmount),
            date: new Date().toISOString(),
        });

        if (error) Alert.alert('Error', error.message);
        else {
            Alert.alert('Success', 'Payment recorded! Money added to plot balance.');
            setPaymentModalVisible(false);
            setPaymentAmount('');
        }
    }

    async function handleCreatePlot() {
        if (!newPlotNumber || !newPlotPrice) return Alert.alert('Error', 'Please fill all fields');

        const { error } = await supabase.from('plots').insert({
            plot_number: newPlotNumber,
            size: newPlotSize,
            total_price: parseFloat(newPlotPrice),
            status: 'Available'
        });

        if (error) Alert.alert('Error', error.message);
        else {
            Alert.alert('Success', 'Plot added to inventory!');
            setAddPlotModalVisible(false);
            fetchPlots();
        }
    }

    async function handleTransferOwnership() {
        if (!selectedPlot || !selectedNewOwner) return Alert.alert('Error', 'Select a new owner');

        const { error } = await supabase.rpc('transfer_plot_ownership', {
            p_plot_id: selectedPlot.id,
            p_new_owner_id: selectedNewOwner.id,
            p_note: 'Admin initiated transfer via App'
        });

        if (error) {
            Alert.alert('Transfer Failed', error.message);
        } else {
            Alert.alert('Success', `Plot transferred to ${selectedNewOwner.full_name}`);
            setTransferModalVisible(false);
            fetchPlots(); // Refresh UI
        }
    }

    // --- UI HANDLERS ---

    const openTransferModal = async (plot) => {
        setSelectedPlot(plot);
        setTransferSearch('');
        setSelectedNewOwner(null);
        await fetchClients();
        setTransferModalVisible(true);
    };

    const openPaymentModal = (plot) => {
        if (!plot.owner_id) {
            Alert.alert("Cannot Add Payment", "This plot has no owner. Please sell/transfer it to a client first.");
            return;
        }
        setSelectedPlot(plot);
        setPaymentModalVisible(true);
    };

    const filteredClients = clients.filter(c =>
        c.full_name?.toLowerCase().includes(transferSearch.toLowerCase()) ||
        c.cnic?.includes(transferSearch)
    );

    if (loading) return <ActivityIndicator style={{ marginTop: 20 }} />;

    return (
        <View style={styles.container}>
            <ScrollView>
                <DataTable>
                    <DataTable.Header>
                        <DataTable.Title style={{ flex: 1 }}>Plot</DataTable.Title>
                        <DataTable.Title style={{ flex: 2 }}>Owner</DataTable.Title>
                        <DataTable.Title style={{ flex: 1.5, justifyContent: 'center' }}>Actions</DataTable.Title>
                    </DataTable.Header>

                    {plots.map((plot) => (
                        <DataTable.Row key={plot.id}>
                            {/* Plot Info */}
                            <DataTable.Cell style={{ flex: 1 }}>
                                <View>
                                    <Text style={{ fontWeight: 'bold' }}>{plot.plot_number}</Text>
                                    <Text style={{ fontSize: 10, color: 'gray' }}>{plot.size}</Text>
                                </View>
                            </DataTable.Cell>

                            {/* Owner Info */}
                            <DataTable.Cell style={{ flex: 2 }}>
                                <View>
                                    <Text>{plot.profiles?.full_name || 'Unsold'}</Text>
                                    <Text style={{ fontSize: 10, color: 'green' }}>
                                        Total Price: {plot.total_price?.toLocaleString()}
                                    </Text>
                                </View>
                            </DataTable.Cell>

                            <DataTable.Cell style={{ flex: 1.5 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <IconButton
                                        icon="account-switch"
                                        size={20}
                                        iconColor="#6200ee"
                                        onPress={() => openTransferModal(plot)}
                                    />
                                    <IconButton
                                        icon="cash"
                                        size={20}
                                        iconColor="green"
                                        disabled={!plot.owner_id}
                                        onPress={() => openPaymentModal(plot)}
                                    />
                                </View>
                            </DataTable.Cell>
                        </DataTable.Row>
                    ))}
                </DataTable>
            </ScrollView>

            {/* FAB */}
            <FAB icon="plus" style={styles.fab} onPress={() => setAddPlotModalVisible(true)} label="Add Plot" />

            <Portal>
                {/* PAYMENT MODAL */}
                <Modal visible={paymentModalVisible} onDismiss={() => setPaymentModalVisible(false)} contentContainerStyle={styles.modal}>
                    <Text variant="headlineSmall" style={{ color: 'green', marginBottom: 5 }}>Receive Payment</Text>
                    <Text style={{ marginBottom: 15, color: 'gray' }}>
                        Recording a payment (installment) for Plot {selectedPlot?.plot_number} from {selectedPlot?.profiles?.full_name}.
                    </Text>

                    <TextInput
                        label="Payment Amount (PKR)"
                        keyboardType="numeric"
                        value={paymentAmount}
                        onChangeText={setPaymentAmount}
                        style={styles.input}
                        left={<TextInput.Affix text="Rs." />}
                    />
                    <Button mode="contained" onPress={handleAddPayment} style={{ marginTop: 10 }} buttonColor="green">
                        Confirm Payment
                    </Button>
                </Modal>

                {/* CREATE PLOT MODAL */}
                <Modal visible={addPlotModalVisible} onDismiss={() => setAddPlotModalVisible(false)} contentContainerStyle={styles.modal}>
                    <Text variant="headlineSmall" style={{ marginBottom: 10 }}>Add New Inventory</Text>

                    <TextInput label="Plot Number (e.g. A-101)" value={newPlotNumber} onChangeText={setNewPlotNumber} style={styles.input} />

                    <Text style={{ marginBottom: 5 }}>Size Category</Text>
                    <SegmentedButtons
                        value={newPlotSize} onValueChange={setNewPlotSize}
                        buttons={[{ value: '5 Marla', label: '5 Marla' }, { value: '10 Marla', label: '10 Marla' }]}
                        style={{ marginBottom: 10 }}
                    />

                    <TextInput
                        label="Total Sale Price (PKR)"
                        keyboardType="numeric"
                        value={newPlotPrice}
                        onChangeText={setNewPlotPrice}
                        style={styles.input}
                        helperText="The full price of the plot."
                    />
                    <Button mode="contained" onPress={handleCreatePlot}>Add to Inventory</Button>
                </Modal>

                {/* TRANSFER MODAL (Unchanged Logic, just UI ref) */}
                <Modal visible={transferModalVisible} onDismiss={() => setTransferModalVisible(false)} contentContainerStyle={styles.modal}>
                    <Text variant="headlineSmall" style={{ marginBottom: 10 }}>Transfer Ownership</Text>
                    {/* ... Existing ... */}
                    <TextInput label="Search New Owner" value={transferSearch} onChangeText={setTransferSearch} style={styles.input} />

                    <ScrollView style={{ maxHeight: 150 }}>
                        {filteredClients.map(client => (
                            <List.Item
                                key={client.id}
                                title={client.full_name}
                                description={client.cnic}
                                left={props => <List.Icon {...props} icon="account" />}
                                right={props => selectedNewOwner?.id === client.id ? <List.Icon {...props} icon="check" /> : null}
                                onPress={() => setSelectedNewOwner(client)}
                                style={{ backgroundColor: selectedNewOwner?.id === client.id ? '#e0e0e0' : 'transparent' }}
                            />
                        ))}
                    </ScrollView>

                    <Button mode="contained" onPress={handleTransferOwnership} disabled={!selectedNewOwner} style={{ marginTop: 10 }}>
                        Confirm Transfer
                    </Button>
                </Modal>
            </Portal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, marginTop: 15 },
    input: { marginBottom: 10, backgroundColor: 'white' },
    modal: { backgroundColor: 'white', padding: 20, margin: 20, borderRadius: 8 },
    fab: { position: 'absolute', margin: 16, right: 0, bottom: 0 },
});
