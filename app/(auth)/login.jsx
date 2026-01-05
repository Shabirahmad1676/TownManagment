import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function signInWithEmail() {
        setLoading(true);
        const { data: { session }, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            Alert.alert('Error', error.message);
        } else {
            // Explicitly check role immediately if needed, mainly to debug
            // But the main job is usually done by index.jsx
            // We will trigger a router replace just in case, though index.jsx usually beats us to it
            if (session) {
                // Let index.jsx handle routing based on role
                router.replace('/');
            }
        }
        setLoading(false);
    }

    return (
        <View style={styles.container}>
            <Text variant="headlineMedium" style={styles.title}>Town Management</Text>
            <View style={styles.form}>
                <TextInput
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={styles.input}
                />
                <TextInput
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry // Fix: Changed from boolean true to attribute presence or boolean
                    style={styles.input}
                />
                <Button
                    mode="contained"
                    onPress={signInWithEmail}
                    loading={loading}
                    style={styles.button}
                >
                    Sign In
                </Button>
                <Button onPress={() => router.push('/(auth)/signup')} style={{ marginTop: 5 }}>
                    Create Account
                </Button>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        textAlign: 'center',
        marginBottom: 30,
        fontWeight: 'bold',
    },
    form: {
        gap: 15,
    },
    input: {
        backgroundColor: 'white',
    },
    button: {
        marginTop: 10,
        paddingVertical: 5,
    },
});
