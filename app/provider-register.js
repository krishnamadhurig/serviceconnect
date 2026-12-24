
import {
    View,
    Text,
    TextInput,
    ScrollView,
    StyleSheet,
    Alert,
    Pressable,
    ActivityIndicator
} from 'react-native';

import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import API from '../src/services/api';
import COLORS from '../src/constants/colors';

export default function ProviderRegisterScreen() {

    const router = useRouter();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [experience, setExperience] = useState('');
    const [address, setAddress] = useState('');
    const [description, setDescription] = useState('');

    const [services, setServices] = useState([]);
    const [selectedServices, setSelectedServices] = useState([]);

    const [loadingServices, setLoadingServices] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    // Fetch available services
    const fetchServices = async () => {
        try {
            const response = await API.get('/services');
            setServices(response.data.services || []);

        } catch (error) {
            console.log(
                'Fetch services error:',
                error.response?.data || error.message
            );

            Alert.alert('Error', 'Unable to load services.');

        } finally {
            setLoadingServices(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    // Select or deselect a service
    const toggleService = (serviceId) => {
        setSelectedServices(previous => {
            if (previous.includes(serviceId)) {
                return previous.filter(id => id !== serviceId);
            }

            return [...previous, serviceId];
        });
    };

    // Register provider
    const handleRegister = async () => {

        if (
            !name.trim() ||
            !email.trim() ||
            !password ||
            !phone.trim() ||
            experience.trim() === '' ||
            !address.trim() ||
            selectedServices.length === 0
        ) {
            Alert.alert(
                'Error',
                'Please fill all required fields and select at least one service.'
            );
            return;
        }

        if (password.length < 6) {
            Alert.alert(
                'Error',
                'Password must contain at least 6 characters.'
            );
            return;
        }

        // Validate Indian mobile number
        if (!/^[6-9]\d{9}$/.test(phone.trim())) {
            Alert.alert(
                'Error',
                'Please enter a valid 10-digit Indian mobile number.'
            );
            return;
        }

        if (
            !Number.isFinite(Number(experience)) ||
            Number(experience) < 0
        ) {
            Alert.alert(
                'Error',
                'Please enter valid experience.'
            );
            return;
        }

        try {
            setIsLoading(true);

            const response = await API.post(
                '/providers/register-provider',
                {
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    password,
                    phone: phone.trim(),
                    experience: Number(experience),
                    address: address.trim(),
                    services: selectedServices,
                    description: description.trim()
                }
            );

            Alert.alert(
                'Success',
                response.data.message,
                [
                    {
                        text: 'Go to Login',
                        onPress: () => router.replace('/login')
                    }
                ]
            );

        } catch (error) {
            console.log(
                'Provider registration error:',
                error.response?.data || error.message
            );

            Alert.alert(
                'Registration Error',
                error.response?.data?.message ||
                'Provider registration failed.'
            );

        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >

            <Text style={styles.title}>
                Provider Registration
            </Text>

            <Text style={styles.subtitle}>
                Register to offer your home services.
            </Text>

            <Text style={styles.label}>Full Name *</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                value={name}
                onChangeText={setName}
            />

            <Text style={styles.label}>Email *</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />

            <Text style={styles.label}>Password *</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter password (minimum 6 characters)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />

            <Text style={styles.label}>Phone *</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter phone number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={10}
            />

            <Text style={styles.label}>Experience (Years) *</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter years of experience"
                value={experience}
                onChangeText={setExperience}
                keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Address *</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your address"
                value={address}
                onChangeText={setAddress}
                multiline
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
                style={[styles.input, styles.description]}
                placeholder="Describe your services and experience"
                value={description}
                onChangeText={setDescription}
                multiline
                maxLength={500}
            />

            <Text style={styles.label}>
                Select Services *
            </Text>

            {loadingServices ? (
                <ActivityIndicator
                    size="large"
                    color={COLORS.primary}
                />
            ) : services.length === 0 ? (
                <Text style={styles.emptyText}>
                    No services available.
                </Text>
            ) : (
                services.map(service => {
                    const isSelected = selectedServices.includes(
                        service._id
                    );

                    return (
                        <Pressable
                            key={service._id}
                            style={[
                                styles.serviceItem,
                                isSelected && styles.selectedService
                            ]}
                            onPress={() => toggleService(service._id)}
                        >
                            <Text style={styles.serviceText}>
                                {isSelected ? '✓ ' : ''}
                                {service.name}
                            </Text>
                        </Pressable>
                    );
                })
            )}

            <Pressable
                style={[
                    styles.registerButton,
                    (isLoading || loadingServices || services.length === 0) &&
                    styles.disabledButton
                ]}
                onPress={handleRegister}
                disabled={
                    isLoading ||
                    loadingServices ||
                    services.length === 0
                }
            >
                <Text style={styles.buttonText}>
                    {isLoading
                        ? 'Registering...'
                        : 'Register as Provider'}
                </Text>
            </Pressable>

            <Pressable
                style={styles.loginContainer}
                onPress={() => router.replace('/login')}
            >
                <Text style={styles.loginText}>
                    Already have an account? Login
                </Text>
            </Pressable>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        backgroundColor: COLORS.background,
        padding: 24
    },

    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: COLORS.secondary,
        textAlign: 'center',
        marginTop: 25,
        marginBottom: 10
    },

    subtitle: {
        fontSize: 15,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: 25
    },

    label: {
        fontSize: 15,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 8,
        marginTop: 12
    },

    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 8,
        padding: 13,
        fontSize: 15,
        color:'#E293B'
    },

    description: {
        minHeight: 90,
        textAlignVertical: 'top'
    },

    serviceItem: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 8,
        padding: 14,
        marginBottom: 8
    },

    selectedService: {
        borderColor: COLORS.primary,
        backgroundColor: '#DBEAFE'
    },

    serviceText: {
        fontSize: 15,
        color: COLORS.text
    },

    emptyText: {
        color: COLORS.textSecondary,
        marginTop: 10
    },

    registerButton: {
        backgroundColor: COLORS.primary,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 25
    },

    disabledButton: {
        opacity: 0.5
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16
    },

    loginContainer: {
        alignItems: 'center',
        marginTop: 22,
        marginBottom: 30
    },

    loginText: {
        color: COLORS.primary,
        fontWeight: 'bold'
    }

});
