import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text, Banner } from 'react-native-paper';
import { supabase } from '../../lib/supabase';

export default function RegisterClient() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [cnic, setCnic] = useState('');
    const [loading, setLoading] = useState(false);

    // NOTE: Creating a user via SQL (rpc) requires Supabase Service Key or Edge Function to call Admin API.
    // Standard 'supabase.auth.signUp' logs in the new user immediately, which would log out the Admin.
    // Therefore, creating new users from the Admin App is complex without a backend function.

    // For this prototype, we will just show an info message, or we can use signUp but it will switch sessions.

    async function handleRegister() {
        Alert.alert(
            "Feature Limitation",
            "To register a new user without logging out the Admin, you must use the Supabase Dashboard or an Edge Function.\n\n" +
            "Workaround: Use the 'Sign Up' screen on a different device to create the Client account."
        );
    }

    return (
        <View style={styles.container}>
            <Banner visible={true} icon="alert-circle-outline">
                Note: To create a new Client account safely, please use the Signup screen or Supabase Dashboard.
            </Banner>

            <Text variant="titleMedium" style={{ marginVertical: 10 }}>Register New Client</Text>
            <TextInput label="Full Name" value={fullName} onChangeText={setFullName} style={styles.input} />
            <TextInput label="CNIC" value={cnic} onChangeText={setCnic} style={styles.input} />
            <TextInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" style={styles.input} />
            <TextInput label="Password" value={password} onChangeText={setPassword} style={styles.input} />

            <Button mode="contained" onPress={handleRegister} loading={loading} style={{ marginTop: 10 }} disabled>
                Create User (Disabled in Prototype)
            </Button>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginTop: 15 },
    input: { marginBottom: 10, backgroundColor: 'white' },
});
