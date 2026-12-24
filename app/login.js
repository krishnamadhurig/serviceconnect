
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    Pressable,
    Alert
} from 'react-native';

import { useState } from 'react';
import { Link, useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

import COLORS from '../src/constants/colors';
import API from '../src/services/api';

export default function LoginScreen() {

    const router = useRouter();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async () => {

        if (!email.trim() || !password) {
            Alert.alert('Error', 'Please enter email and password.');
            return;
        }

        try {
            setIsLoading(true);

            const response = await API.post('/users/login', {
                email: email.trim().toLowerCase(),
                password
            });

            const { token, user } = response.data;

            if (!token || !user || !['customer', 'provider'].includes(user.role)) {
                Alert.alert('Error', 'Invalid login response.');
                return;
            }

            await SecureStore.setItemAsync('userToken', token);

            await SecureStore.setItemAsync(
                'userData',
                JSON.stringify(user)
            );

            if (user.role === 'customer') {
                router.replace('/(tabs)/home');
            } else {
                router.replace('/(provider-tabs)');
            }

        } catch (error) {

            const message =
                error.response?.data?.message ||
                error.message ||
                'Login failed. Please try again.';

            Alert.alert('Login Error', message);

        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>

            <Text style={styles.title}>
                Welcome Back!
            </Text>

            <Text style={styles.subtitle}>
                Login to your ServiceConnect account
            </Text>

            <View style={styles.registerContainer}>

                <Text style={styles.registerText}>
                    Don't have an account?
                </Text>

                <Link href="/register" style={styles.registerLink}>
                    Register
                </Link>

            </View>

            <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#64748B"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />

            <TextInput
    style={styles.input}
    placeholder="Enter your password"
    placeholderTextColor="#64748B"
    selectionColor="#2563EB"
    cursorColor="#2563EB"
    value={password}
    onChangeText={setPassword}
    secureTextEntry
    underlineColorAndroid="transparent"
/>

            <Pressable
                style={[styles.button, isLoading && { opacity: 0.5 }]} 
                onPress={handleLogin}
                disabled={isLoading}
            >
                <Text style={styles.buttonText}>
                    {isLoading ? 'Logging in...' : 'Login'}
                </Text>
            </Pressable>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        padding: 24
    },

    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: 10
    },

    subtitle: {
        fontSize: 16,
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: 30
    },

    input: {
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        padding: 14,
        marginBottom: 16,
        fontSize: 16,
        color: '#1E293B',
        backgroundColor: '#FFFFFF'
    },

    button: {
        backgroundColor: '#2563EB',
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10
    },

    buttonText: {
        color: COLORS.white,
        fontSize: 17,
        fontWeight: 'bold'
    },

    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 20,
        marginBottom: 20
    },

    registerText: {
        color: COLORS.textSecondary
    },

    registerLink: {
        color: COLORS.primary,
        fontWeight: 'bold',
        marginLeft: 5
    }

});
