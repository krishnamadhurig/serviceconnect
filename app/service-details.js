
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    ScrollView
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function ServiceDetailsScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    const serviceId = Array.isArray(params.serviceId)
        ? params.serviceId[0]
        : params.serviceId;

    const name = Array.isArray(params.name)
        ? params.name[0]
        : params.name;

    const icon = Array.isArray(params.icon)
        ? params.icon[0]
        : params.icon;

    const description = Array.isArray(params.description)
        ? params.description[0]
        : params.description;

    const handleBookService = () => {
        if (!serviceId || !name) return;

        router.push({
            pathname: '/booking-form',
            params: {
                serviceId,
                name
            }
        });
    };

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Header */}
                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Ionicons
                        name="arrow-back"
                        size={22}
                        color="#0F172A"
                    />
                    <Text style={styles.backText}>Back</Text>
                </Pressable>

                {/* Service Banner */}
                <View style={styles.banner}>
                    <View style={styles.bannerIcon}>
                        <Text style={styles.serviceIcon}>
                            {icon || '🔧'}
                        </Text>
                    </View>

                    <Text style={styles.bannerLabel}>
                        SERVICE DETAILS
                    </Text>

                    <Text style={styles.title}>
                        {name || 'Home Service'}
                    </Text>

                    <Text style={styles.bannerSubtitle}>
                        Professional help for your home needs
                    </Text>
                </View>

                {/* Description */}
                <View style={styles.card}>
                    <View style={styles.sectionHeading}>
                        <Ionicons
                            name="information-circle-outline"
                            size={22}
                            color="#2563EB"
                        />
                        <Text style={styles.sectionTitle}>
                            About This Service
                        </Text>
                    </View>

                    <Text style={styles.description}>
                        {description ||
                            'Get professional assistance for your home service requirements.'}
                    </Text>
                </View>

                {/* Booking Information */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>
                        Why book with ServiceConnect?
                    </Text>

                    <View style={styles.featureRow}>
                        <View style={styles.featureIcon}>
                            <Ionicons
                                name="calendar-outline"
                                size={21}
                                color="#2563EB"
                            />
                        </View>

                        <View style={styles.featureContent}>
                            <Text style={styles.featureTitle}>
                                Easy Scheduling
                            </Text>
                            <Text style={styles.featureDescription}>
                                Choose a convenient date and time.
                            </Text>
                        </View>
                    </View>

                    <View style={styles.featureRow}>
                        <View style={styles.featureIcon}>
                            <Ionicons
                                name="people-outline"
                                size={21}
                                color="#2563EB"
                            />
                        </View>

                        <View style={styles.featureContent}>
                            <Text style={styles.featureTitle}>
                                Service Professionals
                            </Text>
                            <Text style={styles.featureDescription}>
                                Connect with providers for your requirements.
                            </Text>
                        </View>
                    </View>

                    <View style={styles.featureRow}>
                        <View style={styles.featureIcon}>
                            <Ionicons
                                name="notifications-outline"
                                size={21}
                                color="#2563EB"
                            />
                        </View>

                        <View style={styles.featureContent}>
                            <Text style={styles.featureTitle}>
                                Booking Updates
                            </Text>
                            <Text style={styles.featureDescription}>
                                Stay updated about your booking status.
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Booking Button */}
            <View style={styles.bottomContainer}>
                <Pressable
                    style={[
                        styles.bookButton,
                        (!serviceId || !name) && styles.disabledButton
                    ]}
                    onPress={handleBookService}
                    disabled={!serviceId || !name}
                >
                    <Text style={styles.bookButtonText}>
                        Book This Service
                    </Text>

                    <Ionicons
                        name="arrow-forward"
                        size={20}
                        color="#FFFFFF"
                    />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F1F5F9'
    },

    scrollContent: {
        padding: 18,
        paddingBottom: 25
    },

    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        marginTop: 28,
        marginBottom: 18,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 13,
        paddingVertical: 10,
        borderRadius: 11
    },

    backText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginLeft: 7
    },

    banner: {
        backgroundColor: '#1D4ED8',
        borderRadius: 22,
        padding: 23,
        alignItems: 'center',
        marginBottom: 20
    },

    bannerIcon: {
        width: 100,
        height: 100,
        borderRadius: 28,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 17
    },

    serviceIcon: {
        fontSize: 53
    },

    bannerLabel: {
        fontSize: 11,
        color: '#BFDBFE',
        fontWeight: '800',
        letterSpacing: 1.5
    },

    title: {
        fontSize: 27,
        fontWeight: '800',
        color: '#FFFFFF',
        marginTop: 9,
        textAlign: 'center'
    },

    bannerSubtitle: {
        fontSize: 13,
        color: '#DBEAFE',
        marginTop: 8,
        textAlign: 'center'
    },

    card: {
        backgroundColor: '#FFFFFF',
        padding: 18,
        borderRadius: 17,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    sectionHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 8
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 8
    },

    description: {
        fontSize: 14,
        color: '#64748B',
        lineHeight: 23
    },

    featureRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 15
    },

    featureIcon: {
        width: 43,
        height: 43,
        borderRadius: 12,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center'
    },

    featureContent: {
        flex: 1,
        marginLeft: 12
    },

    featureTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B'
    },

    featureDescription: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 4
    },

    bottomContainer: {
        paddingHorizontal: 18,
        paddingTop: 12,
        paddingBottom: 20,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0'
    },

    bookButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        backgroundColor: '#2563EB',
        paddingVertical: 16,
        borderRadius: 13
    },

    bookButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800'
    },

    disabledButton: {
        opacity: 0.5
    }
});
