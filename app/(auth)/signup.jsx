import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text, SegmentedButtons } from 'react-native-paper';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';

export default function Signup() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState('client'); // Default to client
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleSignup() {
        if (!email || !password || !fullName) return Alert.alert('Error', 'Please fill all fields');
        setLoading(true);

        const { data: { session, user }, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    role: role // Pass selected role to metadata
                }
            }
        });

        if (error) {
            Alert.alert('Signup Error', error.message);
        } else {
            if (!session) {
                Alert.alert('Success', 'Please check your email for verification!');
                router.replace('/(auth)/login');
            } else {
                // Session is active
            }
        }
        setLoading(false);
    }

    return (
        <View style={styles.container}>
            <Text variant="headlineMedium" style={styles.title}>Create Account</Text>
            <View style={styles.form}>
                <TextInput label="Full Name" value={fullName} onChangeText={setFullName} style={styles.input} />

                <View style={{ marginBottom: 10 }}>
                    <Text style={{ marginBottom: 5 }}>Register as:</Text>
                    <SegmentedButtons
                        value={role}
                        onValueChange={setRole}
                        buttons={[
                            { value: 'client', label: 'Client' },
                            { value: 'admin', label: 'Admin (Manager)' },
                        ]}
                    />
                </View>

                <TextInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" style={styles.input} />
                <TextInput label="Password" value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />

                <Button mode="contained" onPress={handleSignup} loading={loading} style={styles.button}>
                    Sign Up
                </Button>
                <Button onPress={() => router.back()} style={{ marginTop: 10 }}>
                    Back to Login
                </Button>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
    title: { textAlign: 'center', marginBottom: 30, fontWeight: 'bold' },
    form: { gap: 15 },
    input: { backgroundColor: 'white' },
    button: { marginTop: 10, paddingVertical: 5 },
});
