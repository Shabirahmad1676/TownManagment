import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Linking } from 'react-native';
import { Card, Text, Button, Chip, Searchbar, ActivityIndicator, Divider, useTheme } from 'react-native-paper';
import { supabase } from '../../lib/supabase';

export default function BuyPlots() {
    const [plots, setPlots] = useState([]);
    const [filteredPlots, setFilteredPlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSize, setSelectedSize] = useState('All');
    const theme = useTheme();

    useEffect(() => {
        fetchAvailablePlots();
    }, []);

    useEffect(() => {
        filterPlots();
    }, [searchQuery, selectedSize, plots]);

    async function fetchAvailablePlots() {
        setLoading(true);
        const { data, error } = await supabase
            .from('plots')
            .select('*')
            .eq('status', 'Available')
            .order('plot_number');

        if (error) {
            Alert.alert('Error', error.message);
        } else {
            setPlots(data || []);
        }
        setLoading(false);
    }

    function filterPlots() {
        let result = plots;

        if (selectedSize !== 'All') {
            result = result.filter(p => p.size === selectedSize);
        }

        if (searchQuery) {
            result = result.filter(p =>
                p.plot_number.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredPlots(result);
    }

    const handleInterest = (plot) => {
        // Simple action: Open dialer or show contact info
        Alert.alert(
            "Interested?",
            `Contact our sales office to buy Plot ${plot.plot_number}.\n\nReferance ID: ${plot.id.split('-')[0].toUpperCase()}`,
            [
                { text: "Cancel", style: "cancel" },
                { text: "Call Now", onPress: () => Linking.openURL('tel:+923001234567') } // Dummy number
            ]
        );
    };

    if (loading) return <ActivityIndicator style={{ marginTop: 20 }} />;

    return (
        <View style={styles.container}>
            {/* Filters */}
            <View style={styles.filterContainer}>
                <Searchbar
                    placeholder="Search Plot Number"
                    onChangeText={setSearchQuery}
                    value={searchQuery}
                    style={styles.searchBar}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
                    {['All', '5 Marla', '10 Marla', '1 Kanal'].map(size => (
                        <Chip
                            key={size}
                            selected={selectedSize === size}
                            onPress={() => setSelectedSize(size)}
                            style={styles.chip}
                            showSelectedOverlay
                        >
                            {size}
                        </Chip>
                    ))}
                </ScrollView>
            </View>

            {/* List */}
            <ScrollView contentContainerStyle={styles.list}>
                {filteredPlots.length === 0 ? (
                    <Text style={{ textAlign: 'center', marginTop: 20, color: 'gray' }}>No available plots found.</Text>
                ) : (
                    filteredPlots.map((plot) => (
                        <Card key={plot.id} style={styles.card}>
                            <Card.Cover source={{ uri: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' }} />
                            <Card.Title
                                title={`Plot ${plot.plot_number}`}
                                subtitle={plot.size}
                                titleStyle={{ fontWeight: 'bold' }}
                            />
                            <Card.Content>
                                <View style={styles.row}>
                                    <Text variant="titleMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
                                        PKR {plot.total_price?.toLocaleString()}
                                    </Text>
                                    <Chip icon="check-circle" compact>Available</Chip>
                                </View>
                                <Divider style={{ marginVertical: 10 }} />
                                <Button mode="contained" onPress={() => handleInterest(plot)}>
                                    I'm Interested
                                </Button>
                            </Card.Content>
                        </Card>
                    ))
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    filterContainer: { padding: 15, backgroundColor: 'white', elevation: 2 },
    searchBar: { marginBottom: 10, backgroundColor: '#f0f0f0' },
    chips: { flexDirection: 'row' },
    chip: { marginRight: 8 },
    list: { padding: 15 },
    card: { marginBottom: 15, overflow: 'hidden' },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }
});
