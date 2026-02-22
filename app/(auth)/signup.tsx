import React, { useState } from 'react'
import { View, StyleSheet, Alert, ScrollView } from 'react-native'
import { Button, TextInput, Text, Surface, HelperText } from 'react-native-paper'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'expo-router'

export default function SignUpScreen() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [phone, setPhone] = useState('')
    const [cnic, setCnic] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    async function handleSignUp() {
        if (!name || !email || !password || !cnic) {
            Alert.alert("Missing Fields", "Please fill in all required fields.")
            return
        }

        setLoading(true)
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name,
                    phone,
                    cnic
                }
            }
        })

        if (error) {
            Alert.alert('Sign Up Failed', error.message)
        } else {
            if (data.session) {
                Alert.alert("Success", "Account created!", [
                    { text: "Continue", onPress: () => router.replace('/(client)/(tabs)/home') }
                ])
            } else {
                Alert.alert("Success", "Please check your email for verification!")
            }
        }
        setLoading(false)
    }

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
                <Text variant="headlineMedium" style={styles.title}>Create Account</Text>
                <Text variant="bodyMedium" style={styles.subtitle}>Join Smart Town</Text>
            </View>

            <Surface style={styles.surface} elevation={2}>
                <TextInput
                    label="Full Name"
                    value={name}
                    onChangeText={setName}
                    mode="outlined"
                    style={styles.input}
                />
                <TextInput
                    label="CNIC (e.g. 12345-1234567-1)"
                    value={cnic}
                    onChangeText={setCnic}
                    keyboardType="numeric"
                    mode="outlined"
                    style={styles.input}
                />
                <TextInput
                    label="Phone Number"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    mode="outlined"
                    style={styles.input}
                />
                <TextInput
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    mode="outlined"
                    style={styles.input}
                />
                <TextInput
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={true}
                    autoCapitalize="none"
                    mode="outlined"
                    style={styles.input}
                />

                <Button
                    mode="contained"
                    onPress={handleSignUp}
                    loading={loading}
                    disabled={loading}
                    style={styles.button}
                    contentStyle={{ paddingVertical: 8 }}
                >
                    Sign Up
                </Button>

                <Button
                    mode="text"
                    onPress={() => router.back()}
                    style={{ marginTop: 16 }}
                >
                    Already have an account? Login
                </Button>
            </Surface>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#F0FDFA',
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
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
        marginBottom: 12,
        width: '100%',
        backgroundColor: 'white'
    },
    button: {
        marginTop: 8,
        width: '100%',
        borderRadius: 8
    }
})
