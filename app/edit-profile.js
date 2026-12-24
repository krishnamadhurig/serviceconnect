
import { useEffect, useState } from 'react';

import {
    View,
    Text,
    TextInput,
    StyleSheet,
    Pressable,
    ActivityIndicator,
    Alert,
    ScrollView
} from 'react-native';

import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../src/constants/colors';
import API from '../src/services/api';

export default function EditProfileScreen() {

    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loadError, setLoadError] = useState(false);

    const [user, setUser] = useState(null);

    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [experience, setExperience] = useState('');
    const [description, setDescription] = useState('');

    // Fetch profile
    const fetchProfile = async () => {
        try {
            setLoading(true);
            setLoadError(false);

            const response = await API.get('/users/profile');

            const profile = response.data.user;

            setUser(profile);
            setName(profile.name || '');
            setPhone(profile.phone || '');
            setAddress(profile.address || '');

            setExperience(
                profile.experience !== undefined
                    ? String(profile.experience)
                    : ''
            );

            setDescription(profile.description || '');

        } catch (error) {
            console.log(
                'Fetch profile error:',
                error.response?.data || error.message
            );

            setLoadError(true);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // Update profile
    const handleUpdateProfile = async () => {

        if (!name.trim()) {
            Alert.alert('Validation', 'Please enter your name.');
            return;
        }

        if (phone.trim() !== '' && !/^[6-9]\d{9}$/.test(phone.trim())) {
            Alert.alert(
                'Validation',
                'Please enter a valid 10-digit Indian mobile number.'
            );
            return;
        }

        if (experience.trim() !== '') {
            const value = Number(experience);

            if (!Number.isFinite(value) || value < 0) {
                Alert.alert(
                    'Validation',
                    'Please enter valid experience.'
                );
                return;
            }
        }

        try {
            setSaving(true);

            await API.put('/users/profile', {

                name: name.trim(),
                phone: phone.trim(),
                address: address.trim(),

                ...(user.role === 'provider' && {
                    experience: experience.trim() === ''
                        ? 0
                        : Number(experience),

                    description: description.trim()
                })

            });

            Alert.alert(
                'Success',
                'Profile updated successfully!',
                [
                    {
                        text: 'OK',
                        onPress: () => router.back()
                    }
                ]
            );

        } catch (error) {
            console.log(
                'Update profile error:',
                error.response?.data || error.message
            );

            Alert.alert(
                'Error',
                error.response?.data?.message ||
                'Unable to update profile.'
            );

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>

                <ActivityIndicator
                    size="large"
                    color={COLORS.primary}
                />

                <Text>Loading profile...</Text>

            </View>
        );
    }

    if (loadError || !user) {
        return (
            <View style={styles.center}>

                <Text style={styles.errorText}>
                    Unable to load profile.
                </Text>

                <Pressable
                    style={styles.button}
                    onPress={fetchProfile}
                >
                    <Text style={styles.buttonText}>
                        Try Again
                    </Text>
                </Pressable>

            </View>
        );
    }

    return (
        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >

            <Pressable
                style={styles.backButton}
                onPress={() => router.back()}
            >
                <Ionicons name="arrow-back" size={22} color={COLORS.text} />
            </Pressable>

            <Text style={styles.title}>
                Edit Profile
            </Text>

            <Text style={styles.label}>Name</Text>

            <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
            />

            <Text style={styles.label}>Phone</Text>

            <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter 10-digit phone number"
                keyboardType="phone-pad"
                maxLength={10}
            />

            <Text style={styles.label}>Address</Text>

            <TextInput
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                placeholder="Enter your address"
                multiline
            />

            {user.role === 'provider' && (
                <>

                    <Text style={styles.label}>
                        Experience (Years)
                    </Text>

                    <TextInput
                        style={styles.input}
                        value={experience}
                        onChangeText={setExperience}
                        placeholder="Enter experience"
                        keyboardType="decimal-pad"
                    />

                    <Text style={styles.label}>
                        Description
                    </Text>

                    <TextInput
                        style={styles.input}
                        value={description}
                        onChangeText={setDescription}
                        placeholder="Describe your services"
                        multiline
                    />

                </>
            )}

            <Pressable
                style={[
                    styles.button,
                    saving && styles.disabledButton
                ]}
                onPress={handleUpdateProfile}
                disabled={saving}
            >

                <Text style={styles.buttonText}>
                    {saving ? 'Saving...' : 'Save Changes'}
                </Text>

            </Pressable>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: COLORS.background
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15
},

    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 25
    },

    label: {
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 7
    },

    input: {
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 8,
        padding: 12,
        marginBottom: 18,
        color: COLORS.text,
        backgroundColor: '#FFFFFF'
    },

    button: {
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 30
    },

    disabledButton: {
        opacity: 0.5
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16
    },

    errorText: {
        color: COLORS.text,
        fontSize: 16,
        marginBottom: 15
    }

});
