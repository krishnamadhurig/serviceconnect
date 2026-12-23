
import { useEffect, useState } from 'react';

import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    Pressable,
    Alert,
    ScrollView
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';

import COLORS from '../../src/constants/colors';
import API from '../../src/services/api';

export default function ProfileScreen() {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const router = useRouter();

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get('/users/profile');
            setUser(response.data.user);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to load profile'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleLogout = () => {

        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel'
                },
                {
                    text: 'Logout',
                    style: 'destructive',

                    onPress: async () => {
                        try {
                            await SecureStore.deleteItemAsync('userToken');
                            await SecureStore.deleteItemAsync('userData');

                            router.replace('/login');

                        } catch (error) {
                            Alert.alert(
                                'Error',
                                'Unable to logout. Please try again.'
                            );
                        }
                    }
                }
            ]
        );
    };

    const getInitials = (name = '') => {
        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part.charAt(0).toUpperCase())
            .join('') || 'U';
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator
                    size="large"
                    color={COLORS.primary}
                />

                <Text style={styles.loadingText}>
                    Loading profile...
                </Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>

                <Ionicons
                    name="alert-circle-outline"
                    size={45}
                    color="#DC2626"
                />

                <Text style={styles.errorText}>
                    {error}
                </Text>

                <Pressable
                    style={styles.retryButton}
                    onPress={fetchProfile}
                >
                    <Ionicons
                        name="refresh"
                        size={18}
                        color="#FFFFFF"
                    />

                    <Text style={styles.buttonText}>
                        Try Again
                    </Text>
                </Pressable>

            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>My Profile</Text>
                <Text style={styles.subtitle}>
                    Manage your personal information
                </Text>
                <Pressable
    style={styles.backButton}
    onPress={() => router.back()}
>
    <Ionicons name="arrow-back" size={18} color="#2563EB" />
    <Text style={styles.backButtonText}>Dashboard</Text>
</Pressable>
            </View>

            {user && (
                <>

                    {/* Profile Card */}
                    <View style={styles.profileCard}>

                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {getInitials(user.name)}
                            </Text>
                        </View>

                        <Text style={styles.userName}>
                            {user.name}
                        </Text>

                        <Text style={styles.userEmail}>
                            {user.email}
                        </Text>

                        <View style={styles.roleBadge}>
                            <Ionicons
                                name={
                                    user.role === 'provider'
                                        ? 'construct-outline'
                                        : 'person-outline'
                                }
                                size={14}
                                color={COLORS.primary}
                            />

                            <Text style={styles.roleText}>
                                {user.role === 'provider'
                                    ? 'Service Provider'
                                    : 'Customer'}
                            </Text>
                        </View>

                    </View>

                    {/* Personal Information */}
                    <View style={styles.section}>

                        <Text style={styles.sectionTitle}>
                            Personal Information
                        </Text>

                        <View style={styles.infoCard}>

                            <View style={styles.infoRow}>
                                <View style={styles.infoIcon}>
                                    <Ionicons
                                        name="person-outline"
                                        size={20}
                                        color={COLORS.primary}
                                    />
                                </View>

                                <View style={styles.infoContent}>
                                    <Text style={styles.infoLabel}>Full Name</Text>
                                    <Text style={styles.infoValue}>
                                        {user.name || 'Not provided'}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.infoRow}>
                                <View style={styles.infoIcon}>
                                    <Ionicons
                                        name="mail-outline"
                                        size={20}
                                        color={COLORS.primary}
                                    />
                                </View>

                                <View style={styles.infoContent}>
                                    <Text style={styles.infoLabel}>Email Address</Text>
                                    <Text style={styles.infoValue}>
                                        {user.email || 'Not provided'}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.infoRow}>
                                <View style={styles.infoIcon}>
                                    <Ionicons
                                        name="call-outline"
                                        size={20}
                                        color={COLORS.primary}
                                    />
                                </View>

                                <View style={styles.infoContent}>
                                    <Text style={styles.infoLabel}>Phone Number</Text>
                                    <Text style={styles.infoValue}>
                                        {user.phone || 'Not provided'}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.infoRow}>
                                <View style={styles.infoIcon}>
                                    <Ionicons
                                        name="location-outline"
                                        size={20}
                                        color={COLORS.primary}
                                    />
                                </View>

                                <View style={styles.infoContent}>
                                    <Text style={styles.infoLabel}>Address</Text>
                                    <Text style={styles.infoValue}>
                                        {user.address || 'Not provided'}
                                    </Text>
                                </View>
                            </View>

                        </View>
                    </View>

                    {/* Provider Information */}
                    {user.role === 'provider' && (

                        <View style={styles.section}>

                            <Text style={styles.sectionTitle}>
                                Provider Information
                            </Text>

                            <View style={styles.infoCard}>

                                <View style={styles.infoRow}>
                                    <View style={styles.infoIcon}>
                                        <Ionicons
                                            name="briefcase-outline"
                                            size={20}
                                            color={COLORS.primary}
                                        />
                                    </View>

                                    <View style={styles.infoContent}>
                                        <Text style={styles.infoLabel}>
                                            Experience
                                        </Text>

                                        <Text style={styles.infoValue}>
                                            {user.experience ?? 0} years
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.divider} />

                                <View style={styles.infoRow}>
                                    <View style={styles.infoIcon}>
                                        <Ionicons
                                            name="document-text-outline"
                                            size={20}
                                            color={COLORS.primary}
                                        />
                                    </View>

                                    <View style={styles.infoContent}>
                                        <Text style={styles.infoLabel}>
                                            Description
                                        </Text>

                                        <Text style={styles.infoValue}>
                                            {user.description || 'Not provided'}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.divider} />

                                <View style={styles.infoRow}>
                                    <View style={styles.infoIcon}>
                                        <Ionicons
                                            name="radio-outline"
                                            size={20}
                                            color={COLORS.primary}
                                        />
                                    </View>

                                    <View style={styles.infoContent}>
                                        <Text style={styles.infoLabel}>
                                            Availability
                                        </Text>

                                        <View style={styles.availabilityRow}>
                                            <View style={[
                                                styles.availabilityDot,
                                                {
                                                    backgroundColor: user.isAvailable
                                                        ? '#16A34A'
                                                        : '#DC2626'
                                                }
                                            ]} />

                                            <Text style={[
                                                styles.infoValue,
                                                {
                                                    color: user.isAvailable
                                                        ? '#16A34A'
                                                        : '#DC2626'
                                                }
                                            ]}>
                                                {user.isAvailable
                                                    ? 'Available'
                                                    : 'Unavailable'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                            </View>

                        </View>
                    )}

                    {/* Actions */}
                    <View style={styles.actions}>

                        <Pressable
                            style={styles.editButton}
                            onPress={() => router.push('/edit-profile')}
                        >
                            <Ionicons
                                name="create-outline"
                                size={20}
                                color="#FFFFFF"
                            />

                            <Text style={styles.buttonText}>
                                Edit Profile
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.logoutButton}
                            onPress={handleLogout}
                        >
                            <Ionicons
                                name="log-out-outline"
                                size={20}
                                color="#DC2626"
                            />

                            <Text style={styles.logoutText}>
                                Logout
                            </Text>
                        </Pressable>

                    </View>

                </>
            )}

            <View style={styles.bottomSpace} />

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F8FAFC'
    },

    content: {
        padding: 20
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#F8FAFC'
    },

    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748B'
    },

    errorText: {
        fontSize: 15,
        color: '#DC2626',
        marginTop: 12,
        textAlign: 'center'
    },

    header: {
        marginBottom: 22
    },

    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#0F172A'
    },

    subtitle: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 5
    },

    profileCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 22,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 25
    },

    avatar: {
        width: 85,
        height: 85,
        borderRadius: 45,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 13
    },

    avatarText: {
        fontSize: 30,
        fontWeight: 'bold',
        color: COLORS.primary
    },

    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A'
    },

    userEmail: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 5
    },

    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 13,
        paddingVertical: 7,
        borderRadius: 20,
        marginTop: 13
    },

    roleText: {
        fontSize: 12,
        color: COLORS.primary,
        fontWeight: 'bold',
        marginLeft: 6
    },

    section: {
        marginBottom: 22
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 12
    },

    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15
    },

    infoIcon: {
        width: 42,
        height: 42,
        borderRadius: 11,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12
    },

    infoContent: {
        flex: 1
    },

    infoLabel: {
        fontSize: 11,
        color: '#94A3B8',
        marginBottom: 5
    },

    infoValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        lineHeight: 20
    },

    divider: {
        height: 1,
        backgroundColor: '#E2E8F0'
    },

    availabilityRow: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    availabilityDot: {
        width: 8,
        height: 8,
        borderRadius: 5,
        marginRight: 7
    },

    actions: {
        marginTop: 5
    },

    editButton: {
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row'
    },

    logoutButton: {
        backgroundColor: '#FFFFFF',
        padding: 15,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#FECACA'
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold',
        marginLeft: 8
    },

    logoutText: {
        color: '#DC2626',
        fontSize: 15,
        fontWeight: 'bold',
        marginLeft: 8
    },

    retryButton: {
        backgroundColor: COLORS.primary,
        padding: 13,
        borderRadius: 10,
        marginTop: 15,
        flexDirection: 'row',
        alignItems: 'center'
    },

    bottomSpace: {
        height: 25
    },
    backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 12
},

backButtonText: {
    color: '#2563EB',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6
},

});
