import React, { useState } from 'react'
import { View, StyleSheet, Alert, Image } from 'react-native'
import { Button, TextInput, Text, Surface, ActivityIndicator, HelperText } from 'react-native-paper'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'expo-router'

export default function LoginScreen() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    async function signInWithEmail() {
        setLoading(true)
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            Alert.alert('Login Failed', error.message)
            setLoading(false)
        } else {
            // Auth listener in _layout will handle redirection
            setLoading(false)
        }
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text variant="headlineMedium" style={styles.title}>Smart Town</Text>
                <Text variant="bodyMedium" style={styles.subtitle}>Client Portal</Text>
            </View>

            <Surface style={styles.surface} elevation={2}>
                <TextInput
                    label="Email"
                    value={email}
                    onChangeText={(text) => setEmail(text)}
                    autoCapitalize="none"
                    mode="outlined"
                    style={styles.input}
                />
                <TextInput
                    label="Password"
                    value={password}
                    onChangeText={(text) => setPassword(text)}
                    secureTextEntry={true}
                    autoCapitalize="none"
                    mode="outlined"
                    style={styles.input}
                />

                <Button
                    mode="contained"
                    onPress={signInWithEmail}
                    loading={loading}
                    disabled={loading}
                    style={styles.button}
                    contentStyle={{ paddingVertical: 8 }}
                >
                    Login
                </Button>

                <Button
                    mode="text"
                    onPress={() => Alert.alert("Contact Admin", "Please contact the town office to create an account.")}
                    style={{ marginTop: 16 }}
                >
                    Need an account?
                </Button>
            </Surface>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#F0FDFA', // teal-50
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        color: '#0F766E',
        fontWeight: 'bold',
    },
    subtitle: {
        color: '#525252'
    },
    surface: {
        padding: 24,
        borderRadius: 16,
        backgroundColor: 'white',
        alignItems: 'center'
    },
    input: {
        marginBottom: 16,
        width: '100%',
        backgroundColor: 'white'
    },
    button: {
        marginTop: 8,
        width: '100%',
        borderRadius: 8
    }
})
