
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    Alert,
    ScrollView,
    Pressable,
    Switch
} from 'react-native';

import { useCallback, useState, useRef, useEffect } from 'react';
import { useRouter, useFocusEffect, useNavigation } from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import API from '../src/services/api';
import COLORS from '../src/constants/colors';

export default function ProviderDashboardScreen() {
    const router = useRouter();
const scrollViewRef=useRef(null);
const navigation = useNavigation();

useEffect(() => {
    const unsubscribe = navigation.addListener('tabPress', () => {
        scrollViewRef.current?.scrollTo({
            y: 0,
            animated: true,
        });
    });

    return unsubscribe;
}, [navigation]);


 const [reviewsY, setReviewsY]=useState(0);

    const [provider, setProvider] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookings, setBookings] = useState([]);
    const [cancellationRequests, setCancellationRequests] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [updatingAvailability, setUpdatingAvailability] = useState(false);

    const fetchProviderDetails = async () => {
        try {
            const response = await API.get('/providers/provider-dashboard');
            setProvider(response.data.provider);
        } catch (error) {
            console.log('Provider dashboard error:', error.response?.data || error.message);
            Alert.alert('Error', 'Unable to load provider details.');
        } finally {
            setLoading(false);
        }
    };

    const fetchProviderBookings = async () => {
        try {
            const response = await API.get('/providers/provider-bookings');
            const allBookings = response.data.bookings || [];

            setBookings(
                allBookings.filter(
                    booking => booking.status !== 'cancellation_requested'
                )
            );
        } catch (error) {
            console.log('Provider bookings error:', error.response?.data || error.message);
        }
    };

    const fetchCancellationRequests = async () => {
        try {
            const response = await API.get('/providers/cancellation-requests');
            setCancellationRequests(response.data.requests || []);
        } catch (error) {
            console.log('Cancellation requests error:', error.response?.data || error.message);
        }
    };

    const fetchProviderReviews = async () => {
        try {
            const response = await API.get('/reviews/provider-reviews');

            setReviews(response.data.reviews || []);
            setAverageRating(response.data.averageRating || 0);
            setTotalReviews(response.data.totalReviews || 0);
        } catch (error) {
            console.log('Fetch provider reviews error:', error.response?.data || error.message);
        }
    };

    const handleAvailabilityChange = async (nextValue) => {
        try {
            setUpdatingAvailability(true);

            const response = await API.put('/providers/availability', {
                isAvailable: nextValue
            });

            setProvider(previous => ({
                ...previous,
                isAvailable: response.data.isAvailable
            }));

            await fetchProviderBookings();

            Alert.alert('Success', response.data.message);
        } catch (error) {
            console.log('Availability update error:', error.response?.data || error.message);
            Alert.alert(
                'Error',
                error.response?.data?.message || 'Unable to update availability.'
            );
        } finally {
            setUpdatingAvailability(false);
        }
    };

    const handleBookingAction = async (bookingId, action) => {
        try {
            let endpoint = '';

            if (action === 'accept') {
                endpoint = `/providers/accept-booking/${bookingId}`;
            } else if (action === 'reject') {
                endpoint = `/providers/reject-booking/${bookingId}`;
            } else if (action === 'complete') {
                endpoint = `/providers/complete-booking/${bookingId}`;
            }

            const response = await API.put(endpoint);

            Alert.alert('Success', response.data.message);
            await fetchProviderBookings();
        } catch (error) {
            console.log('Booking action error:', error.response?.data || error.message);
            Alert.alert(
                'Error',
                error.response?.data?.message || 'Unable to update booking.'
            );
        }
    };

    const handleCancellationAction = async (bookingId, decision) => {
        try {
            const response = await API.put(
                `/providers/review-cancellation/${bookingId}`,
                { decision }
            );

            Alert.alert('Success', response.data.message);

            await fetchCancellationRequests();
            await fetchProviderBookings();
        } catch (error) {
            console.log('Cancellation action error:', error.response?.data || error.message);
            Alert.alert(
                'Error',
                error.response?.data?.message || 'Unable to review cancellation request.'
            );
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchProviderDetails();
            fetchProviderBookings();
            fetchCancellationRequests();
            fetchProviderReviews();
        }, [])
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Loading dashboard...</Text>
            </View>
        );
    }

    const pendingBookings = bookings.filter(
        booking => booking.status === 'pending'
    ).length;

    return (
        <ScrollView
        ref={scrollViewRef}
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.welcomeText}>Welcome back,</Text>
                    <Text style={styles.providerName}>
                        {provider?.name || 'Provider'}!
                    </Text>
                </View>

                <Pressable
                    style={styles.notificationButton}
                    onPress={() => router.push('/(provider-tabs)/notifications')}
                >
                    <Ionicons
                        name="notifications-outline"
                        size={24}
                        color={COLORS.primary}
                    />
                </Pressable>
            </View>

            <Text style={styles.pageTitle}>Dashboard</Text>
            <Text style={styles.subtitle}>
                Manage your services and customer bookings.
            </Text>

            {/* Availability */}
            {provider && (
                <View style={styles.availabilityCard}>
                    <View style={styles.availabilityInfo}>
                        <View style={styles.availabilityHeading}>
                            <Ionicons
                                name="radio-button-on"
                                size={19}
                                color={provider.isAvailable ? '#16A34A' : '#64748B'}
                            />
                            <Text style={styles.cardHeading}>
                                Your Availability
                            </Text>
                        </View>

                        <Text style={styles.availabilityStatus}>
                            {provider.isAvailable ? 'You are Available' : 'You are Unavailable'}
                        </Text>

                        <Text style={styles.cardSubtitle}>
                            {provider.isAvailable
                                ? 'You can receive new bookings.'
                                : 'You will not receive new bookings.'}
                        </Text>
                    </View>

                    <Switch
                        value={provider.isAvailable}
                        onValueChange={handleAvailabilityChange}
                        disabled={updatingAvailability}
                        trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
                        thumbColor={provider.isAvailable ? '#16A34A' : '#64748B'}
                    />
                </View>
            )}

            {/* Summary Cards */}
           
{/* Summary Cards */}
<View style={styles.summaryRow}>
    <Pressable
        style={styles.summaryCard}
        onPress={() => router.push('/(provider-tabs)/bookings')}
    >
        <View style={styles.summaryIconBlue}>
            <Ionicons name="calendar-outline" size={23} color="#2563EB" />
        </View>
        <Text style={styles.summaryNumber}>{bookings.length}</Text>
        <Text style={styles.summaryLabel}>Total Bookings</Text>
        <Text style={{ color: '#2563EB', fontSize: 11, marginTop: 6 }}>
            View all bookings →
        </Text>
    </Pressable>

    <Pressable
        style={styles.summaryCard}
        onPress={() =>
            router.push({
                pathname: '/(provider-tabs)/bookings',
                params: { status: 'pending' }
            })
        }
    >
        <View style={styles.summaryIconGreen}>
            <Ionicons name="time-outline" size={23} color="#16A34A" />
        </View>
        <Text style={styles.summaryNumber}>{pendingBookings}</Text>
        <Text style={styles.summaryLabel}>Pending Bookings</Text>
        <Text style={{ color: '#16A34A', fontSize: 11, marginTop: 6 }}>
            View pending →
        </Text>
    </Pressable>
</View>


            <View style={styles.summaryRow}>
    <Pressable
        style={styles.summaryCard}
        onPress={() => scrollViewRef.current?.scrollTo({
            y: reviewsY,
            animated: true
        })}
    >
        <View style={styles.summaryIconYellow}>
            <Ionicons name="star-outline" size={23} color="#D97706" />
        </View>

        <Text style={styles.summaryNumber}>
            {Number(averageRating).toFixed(1)}
        </Text>
        <Text style={styles.summaryLabel}>Average Rating</Text>
        <Text style={{ color: '#D97706', fontSize: 11, marginTop: 6 }}>
            View reviews →
        </Text>
    </Pressable>

    <Pressable
        style={styles.summaryCard}
        onPress={() => scrollViewRef.current?.scrollTo({
            y: reviewsY,
            animated: true
        })}
    >
        <View style={styles.summaryIconPurple}>
            <Ionicons name="chatbubbles-outline" size={23} color="#7C3AED" />
        </View>

        <Text style={styles.summaryNumber}>{totalReviews}</Text>
        <Text style={styles.summaryLabel}>Total Reviews</Text>
        <Text style={{ color: '#7C3AED', fontSize: 11, marginTop: 6 }}>
            View reviews →
        </Text>
    </Pressable>
</View>
            {/* Provider Information */}
            {provider && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Your Profile</Text>

                    <View style={styles.infoCard}>
                        <View style={styles.infoRow}>
                            <Ionicons name="mail-outline" size={19} color="#64748B" />
                            <Text style={styles.infoText}>{provider.email}</Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons name="call-outline" size={19} color="#64748B" />
                            <Text style={styles.infoText}>
                                {provider.phone || 'Not provided'}
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons name="briefcase-outline" size={19} color="#64748B" />
                            <Text style={styles.infoText}>
                                {provider.experience || 0} years experience
                            </Text>
                        </View>

                        <Text style={styles.servicesHeading}>Your Services</Text>

                        <View style={styles.serviceList}>
                            {provider.services?.length > 0 ? (
                                provider.services.map(service => (
                                    <View key={service._id} style={styles.serviceChip}>
                                        <Text style={styles.serviceChipText}>
                                            {service.name}
                                        </Text>
                                    </View>
                                ))
                            ) : (
                                <Text style={styles.cardSubtitle}>
                                    No services listed.
                                </Text>
                            )}
                        </View>
                    </View>
                </View>
            )}

            {/* Customer Bookings */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    Customer Bookings ({bookings.length})
                </Text>

                {bookings.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Ionicons name="calendar-outline" size={32} color="#94A3B8" />
                        <Text style={styles.emptyText}>No bookings available.</Text>
                    </View>
                ) : (
                    bookings.map(booking => (
                        <View key={booking._id} style={styles.bookingCard}>
                            <View style={styles.bookingHeader}>
                                <Text style={styles.bookingTitle}>
                                    {booking.service?.name || booking.serviceName}
                                </Text>
                                <Text style={styles.status}>
                                    {booking.status.replace(/_/g, ' ')}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Ionicons name="person-outline" size={17} color="#64748B" />
                                <Text style={styles.bookingDetails}>
                                    {booking.customer?.name || 'N/A'}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Ionicons name="call-outline" size={17} color="#64748B" />
                                <Text style={styles.bookingDetails}>
                                    {booking.customer?.phone || 'N/A'}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Ionicons name="calendar-outline" size={17} color="#64748B" />
                                <Text style={styles.bookingDetails}>
                                    {new Date(booking.bookingDate).toLocaleDateString()}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Ionicons name="time-outline" size={17} color="#64748B" />
                                <Text style={styles.bookingDetails}>
                                    {booking.bookingTime}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Ionicons name="location-outline" size={17} color="#64748B" />
                                <Text style={styles.bookingDetails}>
                                    {booking.address}
                                </Text>
                            </View>

                            {booking.status === 'pending' && !booking.provider && (
                                <View style={styles.buttonRow}>
                                    <Pressable
                                        style={styles.acceptButton}
                                        onPress={() => handleBookingAction(booking._id, 'accept')}
                                    >
                                        <Text style={styles.buttonText}>Accept</Text>
                                    </Pressable>

                                    <Pressable
                                        style={styles.rejectButton}
                                        onPress={() => handleBookingAction(booking._id, 'reject')}
                                    >
                                        <Text style={styles.buttonText}>Reject</Text>
                                    </Pressable>
                                </View>
                            )}

                            {booking.status === 'confirmed' && (
                                <Pressable
                                    style={styles.completeButton}
                                    onPress={() => handleBookingAction(booking._id, 'complete')}
                                >
                                    <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                                    <Text style={styles.buttonText}>Mark as Completed</Text>
                                </Pressable>
                            )}
                        </View>
                    ))
                )}
            </View>

            {/* Cancellation Requests */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    Cancellation Requests ({cancellationRequests.length})
                </Text>

                {cancellationRequests.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Ionicons name="checkmark-circle-outline" size={32} color="#94A3B8" />
                        <Text style={styles.emptyText}>No cancellation requests.</Text>
                    </View>
                ) : (
                    cancellationRequests.map(booking => (
                        <View key={booking._id} style={styles.bookingCard}>
                            <Text style={styles.bookingTitle}>
                                {booking.service?.name || booking.serviceName}
                            </Text>

                            <Text style={styles.bookingDetails}>
                                Customer: {booking.customer?.name || 'N/A'}
                            </Text>

                            <Text style={styles.bookingDetails}>
                                Date: {new Date(booking.bookingDate).toLocaleDateString()}
                            </Text>

                            <View style={styles.requestBadge}>
                                <Text style={styles.requestBadgeText}>
                                    Cancellation Requested
                                </Text>
                            </View>

                            <View style={styles.buttonRow}>
                                <Pressable
                                    style={styles.acceptButton}
                                    onPress={() => handleCancellationAction(booking._id, 'approve')}
                                >
                                    <Text style={styles.buttonText}>Approve</Text>
                                </Pressable>

                                <Pressable
                                    style={styles.rejectButton}
                                    onPress={() => handleCancellationAction(booking._id, 'reject')}
                                >
                                    <Text style={styles.buttonText}>Reject</Text>
                                </Pressable>
                            </View>
                        </View>
                    ))
                )}
            </View>

            {/* Customer Reviews */}
            <View
    style={styles.section}
    onLayout={(event) => setReviewsY(event.nativeEvent.layout.y)}
>
    <Text style={styles.sectionTitle}>Customer Reviews</Text>

                <View style={styles.ratingCard}>
                    <Text style={styles.ratingNumber}>
                        {Number(averageRating).toFixed(1)}
                    </Text>
                    <Text style={styles.ratingStars}>★★★★★</Text>
                    <Text style={styles.cardSubtitle}>
                        Based on {totalReviews} reviews
                    </Text>
                </View>

                {reviews.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Ionicons name="chatbubble-outline" size={32} color="#94A3B8" />
                        <Text style={styles.emptyText}>No reviews received yet.</Text>
                    </View>
                ) : (
                    reviews.map(review => (
                        <View key={review._id} style={styles.bookingCard}>
                            <Text style={styles.bookingTitle}>
                                {review.customer?.name || 'Customer'}
                            </Text>

                            <Text style={styles.bookingDetails}>
                                Service: {review.service?.name || 'Service'}
                            </Text>

                            <Text style={styles.reviewStars}>
                                {'⭐'.repeat(review.rating)}
                            </Text>

                            <Text style={styles.bookingDetails}>
                                {review.comment || 'No comment'}
                            </Text>
                        </View>
                    ))
                )}
            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC'
    },
    content: {
        padding: 20,
        paddingBottom: 35
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    loadingText: {
        marginTop: 10,
        color: '#64748B'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 22
    },
    welcomeText: {
        fontSize: 14,
        color: '#64748B'
    },
    providerName: {
        fontSize: 23,
        fontWeight: 'bold',
        color: '#0F172A',
        marginTop: 3
    },
    notificationButton: {
        width: 46,
        height: 46,
        borderRadius: 14,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center'
    },
    pageTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#0F172A'
    },
    subtitle: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 5,
        marginBottom: 20
    },
    availabilityCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 17,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },
    availabilityInfo: {
        flex: 1,
        marginRight: 10
    },
    availabilityHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    cardHeading: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#0F172A'
    },
    availabilityStatus: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#0F172A',
        marginTop: 9
    },
    cardSubtitle: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 5
    },
    summaryRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12
    },
    summaryCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 15,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },
    summaryIconBlue: {
        backgroundColor: '#DBEAFE',
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    summaryIconGreen: {
        backgroundColor: '#DCFCE7',
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    summaryIconYellow: {
        backgroundColor: '#FEF3C7',
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    summaryIconPurple: {
        backgroundColor: '#EDE9FE',
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    summaryNumber: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#0F172A',
        marginTop: 12
    },
    summaryLabel: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 4
    },
    section: {
        marginTop: 24
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 13
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 17,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: '#334155'
    },
    servicesHeading: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#0F172A',
        marginTop: 8,
        marginBottom: 10
    },
    serviceList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },
    serviceChip: {
        backgroundColor: '#EFF6FF',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 7
    },
    serviceChipText: {
        color: '#2563EB',
        fontSize: 12,
        fontWeight: '600'
    },
    bookingCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },
    bookingHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 8,
        marginBottom: 13
    },
    bookingTitle: {
        flex: 1,
        fontSize: 17,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 10
    },
    bookingDetails: {
        flex: 1,
        fontSize: 13,
        color: '#475569'
    },
    status: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#2563EB',
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 20,
        overflow: 'hidden',
        textTransform: 'capitalize'
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 15
    },
    acceptButton: {
        flex: 1,
        backgroundColor: '#16A34A',
        padding: 13,
        borderRadius: 10,
        alignItems: 'center'
    },
    rejectButton: {
        flex: 1,
        backgroundColor: '#DC2626',
        padding: 13,
        borderRadius: 10,
        alignItems: 'center'
    },
    completeButton: {
        backgroundColor: COLORS.primary,
        padding: 13,
        borderRadius: 10,
        marginTop: 15,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 7
    },
    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 13
    },
    requestBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 8,
        marginTop: 5
    },
    requestBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#92400E'
    },
    emptyCard: {
        backgroundColor: '#FFFFFF',
        padding: 22,
        borderRadius: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },
    emptyText: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 9,
        textAlign: 'center'
    },
    ratingCard: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 12
    },
    ratingNumber: {
        fontSize: 34,
        fontWeight: 'bold',
        color: '#0F172A'
    },
    ratingStars: {
        fontSize: 22,
        color: '#F59E0B',
        marginTop: 4,
        letterSpacing: 2
    },
    reviewStars: {
        fontSize: 17,
        marginBottom: 10
    }
});
