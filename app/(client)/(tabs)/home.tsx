import React, { useEffect, useState } from 'react'
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native'
import { Card, Text, Button, Chip, Searchbar, useTheme, ActivityIndicator } from 'react-native-paper'
import { supabase } from '../../../lib/supabase'
import { useRouter } from 'expo-router'

type Plot = {
    id: string
    plot_number: string
    town_name: string
    size_marla: number
    total_price: number
    status: string
}

export default function HomeScreen() {
    const [plots, setPlots] = useState<Plot[]>([])
    const [filteredPlots, setFilteredPlots] = useState<Plot[]>([])
    const [loading, setLoading] = useState(true)
    const [filterSize, setFilterSize] = useState<number | null>(null) // null = All
    const [searchQuery, setSearchQuery] = useState('')
    const theme = useTheme()
    const router = useRouter()

    const fetchPlots = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('plots')
            .select('*')
            .eq('status', 'Available')
            .order('plot_number', { ascending: true })

        if (error) {
            console.error(error)
        } else {
            setPlots(data || [])
            setFilteredPlots(data || [])
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchPlots()
    }, [])

    useEffect(() => {
        let result = plots
        if (filterSize) {
            result = result.filter(p => p.size_marla === filterSize)
        }
        if (searchQuery) {
            result = result.filter(p =>
                p.plot_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.town_name?.toLowerCase().includes(searchQuery.toLowerCase())
            )
        }
        setFilteredPlots(result)
    }, [filterSize, searchQuery, plots])

    const renderItem = ({ item }: { item: Plot }) => (
        <Card style={styles.card} mode="elevated">
            <Card.Content>
                <View style={styles.cardHeader}>
                    <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>{item.plot_number}</Text>
                    <Chip compact mode="outlined" textStyle={{ fontSize: 10 }}>{item.size_marla} Marla</Chip>
                </View>
                <Text variant="bodyMedium" style={{ color: theme.colors.secondary, marginTop: 4 }}>
                    {item.town_name || 'Main Town'}
                </Text>
                <Text variant="headlineSmall" style={{ marginTop: 8, color: theme.colors.primary, fontWeight: 'bold' }}>
                    PKR {item.total_price.toLocaleString()}
                </Text>
            </Card.Content>
            <Card.Actions>
                <Button
                    mode="contained"
                    onPress={() => router.push({
                        pathname: '/(client)/plot/[id]',
                        params: { id: item.id }
                    })}
                >
                    Buy Now
                </Button>
            </Card.Actions>
        </Card>
    )

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text variant="headlineMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Browse Plots</Text>
            </View>

            <Searchbar
                placeholder="Search Plot # or Town"
                onChangeText={setSearchQuery}
                value={searchQuery}
                style={styles.searchBar}
            />

            <View style={styles.filters}>
                <Chip
                    selected={filterSize === null}
                    onPress={() => setFilterSize(null)}
                    mode="outlined"
                    style={styles.chip}
                >
                    All
                </Chip>
                <Chip
                    selected={filterSize === 5}
                    onPress={() => setFilterSize(5)}
                    mode="outlined"
                    style={styles.chip}
                >
                    5 Marla
                </Chip>
                <Chip
                    selected={filterSize === 10}
                    onPress={() => setFilterSize(10)}
                    mode="outlined"
                    style={styles.chip}
                >
                    10 Marla
                </Chip>
                <Chip
                    selected={filterSize === 20}
                    onPress={() => setFilterSize(20)}
                    mode="outlined"
                    style={styles.chip}
                >
                    1 Kanal
                </Chip>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" />
                </View>
            ) : (
                <FlatList
                    data={filteredPlots}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchPlots} />}
                    ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>No available plots found.</Text>}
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
        marginBottom: 16,
        marginTop: 20
    },
    searchBar: {
        backgroundColor: 'white',
        marginBottom: 12,
    },
    filters: {
        flexDirection: 'row',
        marginBottom: 16,
        flexWrap: 'wrap'
    },
    chip: {
        marginRight: 8,
        backgroundColor: 'white'
    },
    list: {
        paddingBottom: 20,
    },
    card: {
        marginBottom: 16,
        backgroundColor: 'white'
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    }
})
