
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
    Pressable
} from 'react-native';

import { Link, router } from 'expo-router';
import { useState } from 'react';

import COLORS from '../src/constants/colors';

import CustomInput from '../src/components/CustomInput';
import CustomButton from '../src/components/CustomButton';

import API from '../src/services/api';

export default function RegisterScreen() {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {

        if (
            !name.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            Alert.alert('Error', 'Please fill in all fields.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        try {
            setIsLoading(true);

            const response = await API.post('/users/register', {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password: password
            });

            Alert.alert(
                'Success',
                response.data.message || 'Registration Successful!',
                [
                    {
                        text: 'Go to Login',
                        onPress: () => router.replace('/login')
                    }
                ]
            );

        } catch (error) {
            const message =
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message ||
                'Registration failed. Please try again.';

            Alert.alert('Registration Error', message);

        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>

            <Text style={styles.title}>Create Account</Text>

            <Text style={styles.subtitle}>
                Join ServiceConnect and book services easily.
            </Text>

            <CustomInput
                label="Full Name"
                value={name}
                onChangeText={setName}
                placeholder="Enter your full name"
            />

            <CustomInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                keyboardType="email-address"
            />

            <CustomInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                secureTextEntry
            />

            <CustomInput
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter your password"
                secureTextEntry
            />

            <CustomButton
                title={isLoading ? 'Registering...' : 'Register'}
                onPress={handleRegister}
                disabled={isLoading}
            />

            <View style={styles.loginContainer}>
                <Text style={styles.loginText}>
                    Already have an account?
                </Text>

                <Link href="/login" style={styles.loginLink}>
                    Login
                </Link>
            </View>

            <View style={styles.providerContainer}>
                <Text style={styles.providerText}>
                    Want to offer home services?
                </Text>

                <Pressable
                    onPress={() => router.push('/provider-register')}
                >
                    <Text style={styles.providerLink}>
                        Register as a Provider
                    </Text>
                </Pressable>
            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        padding: 24
    },

    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.secondary,
        textAlign: 'center',
        marginBottom: 10
    },

    subtitle: {
        fontSize: 15,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: 30
    },

    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 20
    },

    loginText: {
        color: COLORS.textSecondary
    },

    loginLink: {
        color: COLORS.primary,
        fontWeight: 'bold',
        marginLeft: 5
    },

    providerContainer: {
        alignItems: 'center',
        marginTop: 30
    },

    providerText: {
        color: COLORS.textSecondary,
        marginBottom: 8
    },

    providerLink: {
        color: COLORS.primary,
        fontWeight: 'bold',
        fontSize: 16
    }

});
