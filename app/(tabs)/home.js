
import { useRouter } from 'expo-router';

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    ActivityIndicator,
    Pressable
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';

import COLORS from '../../src/constants/colors';
import ServiceCategoryCard from '../../src/components/ServiceCategoryCard';
import API from '../../src/services/api';

export default function HomeScreen() {
    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [error, setError] = useState('');

    const fetchServices = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get('/services');

            setCategories(
                Array.isArray(response.data.services)
                    ? response.data.services
                    : []
            );
        } catch (error) {
            console.log(
                'Failed to fetch services:',
                error.response?.data || error.message
            );

            setError('Unable to load services. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    const filteredCategories = categories.filter(item =>
        item.name?.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            {/* Welcome Banner */}
            <View style={styles.welcomeBanner}>
                <View style={styles.bannerTop}>
                    <View>
                        <Text style={styles.greeting}>HELLO THERE 👋</Text>
                        <Text style={styles.bannerTitle}>
                            Your home,{'\n'}our responsibility.
                        </Text>
                    </View>

                    <View style={styles.bannerIcon}>
                        <Ionicons
                            name="home-outline"
                            size={38}
                            color="#FFFFFF"
                        />
                    </View>
                </View>

                <Text style={styles.bannerSubtitle}>
                    Book trusted professionals for all your home needs.
                </Text>

                <View style={styles.trustLabel}>
                    <Ionicons
                        name="shield-checkmark"
                        size={16}
                        color="#FFFFFF"
                    />
                    <Text style={styles.trustText}>
                        Convenient home services
                    </Text>
                </View>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Ionicons
                    name="search-outline"
                    size={21}
                    color="#64748B"
                />

                <TextInput
                    style={styles.search}
                    placeholder="What service are you looking for?"
                    placeholderTextColor="#94A3B8"
                    value={searchText}
                    onChangeText={setSearchText}
                    autoCorrect={false}
                />

                {searchText.length > 0 && (
                    <Pressable onPress={() => setSearchText('')}>
                        <Ionicons
                            name="close-circle"
                            size={21}
                            color="#64748B"
                        />
                    </Pressable>
                )}
            </View>

            {/* Categories */}
            <View style={styles.sectionHeader}>
                <View>
                    <Text style={styles.sectionTitle}>
                        Explore Services
                    </Text>
                    <Text style={styles.sectionSubtitle}>
                        Find the right help for your home
                    </Text>
                </View>

                <View style={styles.categoryCount}>
                    <Text style={styles.categoryCountText}>
                        {categories.length} Services
                    </Text>
                </View>
            </View>

            {loading ? (
                <View style={styles.messageContainer}>
                    <ActivityIndicator
                        size="large"
                        color={COLORS.primary}
                    />
                    <Text style={styles.message}>
                        Finding services for you...
                    </Text>
                </View>
            ) : error ? (
                <View style={styles.messageContainer}>
                    <Ionicons
                        name="cloud-offline-outline"
                        size={42}
                        color="#DC2626"
                    />

                    <Text style={styles.errorText}>{error}</Text>

                    <Pressable
                        style={styles.retryButton}
                        onPress={fetchServices}
                    >
                        <Ionicons
                            name="refresh"
                            size={17}
                            color="#FFFFFF"
                        />
                        <Text style={styles.retryText}>Try Again</Text>
                    </Pressable>
                </View>
            ) : (
                <View style={styles.categoryContainer}>
                    {filteredCategories.length > 0 ? (
                        filteredCategories.map(item => (
                            <ServiceCategoryCard
                                key={item._id}
                                title={item.name}
                                icon={item.icon}
                                onPress={() => router.push({
                                    pathname: '/service-details',
                                    params: {
                                        serviceId: item._id,
                                        name: item.name,
                                        icon: item.icon,
                                        description: item.description || ''
                                    }
                                })}
                            />
                        ))
                    ) : (
                        <View style={styles.noResults}>
                            <Ionicons
                                name="search-outline"
                                size={35}
                                color="#94A3B8"
                            />
                            <Text style={styles.noResultsTitle}>
                                No services found
                            </Text>
                            <Text style={styles.message}>
                                Try searching with another service name.
                            </Text>
                        </View>
                    )}
                </View>
            )}

            {/* Benefits Section */}
            <View style={styles.benefitsSection}>
                <Text style={styles.benefitsTitle}>
                    Why choose ServiceConnect?
                </Text>

                <View style={styles.benefitCard}>
                    <View style={styles.benefitIcon}>
                        <Ionicons
                            name="time-outline"
                            size={23}
                            color="#2563EB"
                        />
                    </View>
                    <View style={styles.benefitContent}>
                        <Text style={styles.benefitHeading}>
                            Easy Booking
                        </Text>
                        <Text style={styles.benefitDescription}>
                            Book home services in just a few steps.
                        </Text>
                    </View>
                </View>

                <View style={styles.benefitCard}>
                    <View style={styles.benefitIcon}>
                        <Ionicons
                            name="people-outline"
                            size={23}
                            color="#2563EB"
                        />
                    </View>
                    <View style={styles.benefitContent}>
                        <Text style={styles.benefitHeading}>
                            Professional Service
                        </Text>
                        <Text style={styles.benefitDescription}>
                            Connect with service providers for your needs.
                        </Text>
                    </View>
                </View>

                <View style={styles.benefitCard}>
                    <View style={styles.benefitIcon}>
                        <Ionicons
                            name="calendar-outline"
                            size={23}
                            color="#2563EB"
                        />
                    </View>
                    <View style={styles.benefitContent}>
                        <Text style={styles.benefitHeading}>
                            Manage Bookings
                        </Text>
                        <Text style={styles.benefitDescription}>
                            Track your bookings and service updates easily.
                        </Text>
                    </View>
                </View>
            </View>

            <Text style={styles.footer}>
                Made for easier everyday living 💙
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F1F5F9'
    },

    content: {
        padding: 18,
        paddingBottom: 35
    },

    welcomeBanner: {
        backgroundColor: '#1D4ED8',
        borderRadius: 22,
        padding: 21,
        marginTop: 8,
        marginBottom: 22,
        overflow: 'hidden'
    },

    bannerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    greeting: {
        fontSize: 12,
        fontWeight: '800',
        color: '#BFDBFE',
        letterSpacing: 1
    },

    bannerTitle: {
        fontSize: 27,
        fontWeight: '800',
        color: '#FFFFFF',
        lineHeight: 35,
        marginTop: 10
    },

    bannerIcon: {
        width: 70,
        height: 70,
        borderRadius: 22,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center'
    },

    bannerSubtitle: {
        color: '#DBEAFE',
        fontSize: 13,
        lineHeight: 20,
        marginTop: 15
    },

    trustLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: '#2563EB',
        paddingHorizontal: 11,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 15,
        gap: 6
    },

    trustText: {
        fontSize: 11,
        color: '#FFFFFF',
        fontWeight: '700'
    },

    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 27,
        height: 56,
        elevation: 2
    },

    search: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 10,
        fontSize: 14,
        color: '#0F172A'
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 17
    },

    sectionTitle: {
        fontSize: 21,
        fontWeight: '800',
        color: '#0F172A'
    },

    sectionSubtitle: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 5
    },

    categoryCount: {
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 9
    },

    categoryCountText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#1D4ED8'
    },

    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between'
    },

    messageContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 25,
        minHeight: 160
    },

    message: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 10,
        textAlign: 'center'
    },

    errorText: {
        fontSize: 14,
        color: '#DC2626',
        marginTop: 12,
        textAlign: 'center'
    },

    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        backgroundColor: '#2563EB',
        paddingHorizontal: 20,
        paddingVertical: 11,
        borderRadius: 10,
        marginTop: 15
    },

    retryText: {
        color: '#FFFFFF',
        fontWeight: '700'
    },

    noResults: {
        width: '100%',
        alignItems: 'center',
        padding: 25,
        backgroundColor: '#FFFFFF',
        borderRadius: 15
    },

    noResultsTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#334155',
        marginTop: 10
    },

    benefitsSection: {
        marginTop: 28
    },

    benefitsTitle: {
        fontSize: 19,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 14
    },

    benefitCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 14,
        marginBottom: 11,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    benefitIcon: {
        width: 44,
        height: 44,
        borderRadius: 13,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center'
    },

    benefitContent: {
        flex: 1,
        marginLeft: 13
    },

    benefitHeading: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1E293B'
    },

    benefitDescription: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 4,
        lineHeight: 18
    },

    footer: {
        textAlign: 'center',
        color: '#94A3B8',
        fontSize: 12,
        marginTop: 18
    }
});
