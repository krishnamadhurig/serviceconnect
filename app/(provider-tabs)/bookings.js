
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Alert,
    Pressable
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';

import API from '../../src/services/api';
import COLORS from '../../src/constants/colors';

export default function ProviderBookingsScreen() {
    const router = useRouter();
    const { status } = useLocalSearchParams();

    const isPendingView = status === 'pending';

    const [bookings, setBookings] = useState([]);
    const [cancellationRequests, setCancellationRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = async () => {
        try {
            const response = await API.get('/providers/provider-bookings');
            setBookings(response.data.bookings || []);
        } catch (error) {
            console.log(
                'Bookings error:',
                error.response?.data || error.message
            );

            Alert.alert('Error', 'Unable to fetch bookings.');
        }
    };

    const fetchCancellationRequests = async () => {
        try {
            const response = await API.get('/providers/cancellation-requests');
            setCancellationRequests(response.data.requests || []);
        } catch (error) {
            console.log(
                'Cancellation error:',
                error.response?.data || error.message
            );
        }
    };

    const loadData = async () => {
        setLoading(true);

        await Promise.all([
            fetchBookings(),
            fetchCancellationRequests()
        ]);

        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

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

            await loadData();

        } catch (error) {
            console.log(
                'Booking action error:',
                error.response?.data || error.message
            );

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

            await loadData();

        } catch (error) {
            console.log(
                'Cancellation action error:',
                error.response?.data || error.message
            );

            Alert.alert(
                'Error',
                error.response?.data?.message ||
                'Unable to review cancellation request.'
            );
        }
    };

    const activeBookings = bookings.filter(
        booking => booking.status !== 'cancellation_requested'
    );

    const displayedBookings = isPendingView
        ? activeBookings.filter(booking => booking.status === 'pending')
        : activeBookings;

    const pendingCount = activeBookings.filter(
        booking => booking.status === 'pending'
    ).length;

    const confirmedCount = activeBookings.filter(
        booking => booking.status === 'confirmed'
    ).length;

    const completedCount = activeBookings.filter(
        booking => booking.status === 'completed'
    ).length;

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return '#D97706';
            case 'confirmed':
                return '#2563EB';
            case 'completed':
                return '#16A34A';
            case 'cancelled':
            case 'rejected':
                return '#DC2626';
            default:
                return COLORS.textSecondary;
        }
    };

    const formatDate = (date) => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Loading bookings...</Text>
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
{/* Header */}
<View style={styles.header}>
    <View style={{ flex: 1 }}>
        <Text style={styles.title}>
            {isPendingView ? 'Pending Bookings' : 'My Bookings'}
        </Text>

        <Text style={styles.subtitle}>
            {isPendingView
                ? 'Manage your pending customer bookings'
                : 'Manage your customer appointments'}
        </Text>

        {/* Back to Dashboard */}
        <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
        >
            <Ionicons name="arrow-back" size={18} color="#2563EB" />
            <Text style={styles.backButtonText}>Dashboard</Text>
        </Pressable>
    </View>

    <Pressable style={styles.refreshIcon} onPress={loadData}>
        <Ionicons name="refresh" size={22} color={COLORS.primary} />
    </Pressable>
</View>

            {/* Summary Cards */}
            <View style={styles.summaryRow}>

                <View style={styles.summaryCard}>
                    <Ionicons name="calendar-outline" size={22} color="#2563EB" />
                    <Text style={styles.summaryNumber}>
                        {activeBookings.length}
                    </Text>
                    <Text style={styles.summaryLabel}>Total</Text>
                </View>

                <View style={styles.summaryCard}>
                    <Ionicons name="time-outline" size={22} color="#D97706" />
                    <Text style={styles.summaryNumber}>
                        {pendingCount}
                    </Text>
                    <Text style={styles.summaryLabel}>Pending</Text>
                </View>

                <View style={styles.summaryCard}>
                    <Ionicons name="checkmark-circle-outline" size={22} color="#16A34A" />
                    <Text style={styles.summaryNumber}>
                        {confirmedCount}
                    </Text>
                    <Text style={styles.summaryLabel}>Confirmed</Text>
                </View>

                <View style={styles.summaryCard}>
                    <Ionicons name="checkmark-done-outline" size={22} color="#7C3AED" />
                    <Text style={styles.summaryNumber}>
                        {completedCount}
                    </Text>
                    <Text style={styles.summaryLabel}>Completed</Text>
                </View>

            </View>

            {/* Customer Bookings */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                    {isPendingView ? 'Pending Bookings' : 'Customer Bookings'}
                </Text>

                <Text style={styles.countText}>
                    {displayedBookings.length}
                </Text>
            </View>


            {displayedBookings.length === 0 ? (
                <View style={styles.emptyCard}>
                    <Ionicons
                        name="calendar-outline"
                        size={40}
                        color="#94A3B8"
                    />
                    <Text style={styles.emptyTitle}>
                        {isPendingView
                            ? 'No pending bookings available'
                            : 'No bookings yet'}
                    </Text>

                    <Text style={styles.emptyText}>
                        {isPendingView
                            ? 'You do not have any pending bookings right now.'
                            : 'New customer bookings will appear here.'}
                    </Text>
                </View>
            ) : (
                displayedBookings.map(booking => (

                    <View key={booking._id} style={styles.card}>

                        <View style={styles.cardHeader}>
                            <View style={styles.serviceIcon}>
                                <Ionicons
                                    name="construct-outline"
                                    size={23}
                                    color={COLORS.primary}
                                />
                            </View>

                            <View style={styles.serviceInfo}>
                                <Text style={styles.bookingTitle}>
                                    {booking.service?.name || booking.serviceName}
                                </Text>
                                <Text style={styles.bookingId}>
                                    Booking #{booking._id.slice(-6)}
                                </Text>
                            </View>

                            <View style={[
                                styles.statusBadge,
                                { backgroundColor: `${getStatusColor(booking.status)}18` }
                            ]}>
                                <Text style={[
                                    styles.statusText,
                                    { color: getStatusColor(booking.status) }
                                ]}>
                                    {booking.status.replace(/_/g, ' ')}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.detailRow}>
                            <Ionicons name="person-outline" size={17} color="#64748B" />
                            <Text style={styles.detailText}>
                                {booking.customer?.name || 'N/A'}
                            </Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Ionicons name="call-outline" size={17} color="#64748B" />
                            <Text style={styles.detailText}>
                                {booking.customer?.phone || 'N/A'}
                            </Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Ionicons name="calendar-outline" size={17} color="#64748B" />
                            <Text style={styles.detailText}>
                                {formatDate(booking.bookingDate)}
                            </Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Ionicons name="time-outline" size={17} color="#64748B" />
                            <Text style={styles.detailText}>
                                {booking.bookingTime}
                            </Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Ionicons name="location-outline" size={17} color="#64748B" />
                            <Text style={styles.detailText}>
                                {booking.address}
                            </Text>
                        </View>

                        {booking.status === 'pending' && !booking.provider && (
                            <View style={styles.buttonRow}>

                                <Pressable
                                    style={styles.acceptButton}
                                    onPress={() => handleBookingAction(booking._id, 'accept')}
                                >
                                    <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                                    <Text style={styles.buttonText}>Accept</Text>
                                </Pressable>

                                <Pressable
                                    style={styles.rejectButton}
                                    onPress={() => handleBookingAction(booking._id, 'reject')}
                                >
                                    <Ionicons name="close" size={18} color="#FFFFFF" />
                                    <Text style={styles.buttonText}>Reject</Text>
                                </Pressable>

                            </View>
                        )}

                        {booking.status === 'confirmed' && (
                            <Pressable
                                style={styles.completeButton}
                                onPress={() => handleBookingAction(booking._id, 'complete')}
                            >
                                <Ionicons name="checkmark-done" size={18} color="#FFFFFF" />
                                <Text style={styles.buttonText}>
                                    Mark as Completed
                                </Text>
                            </Pressable>
                        )}

                    </View>
                ))
            )}

            {/* Cancellation Requests */}
            {!isPendingView && (
                <>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Cancellation Requests</Text>
                        <Text style={styles.countText}>
                            {cancellationRequests.length}
                        </Text>
                    </View>

                    {cancellationRequests.length === 0 ? (
                        <View style={styles.emptyCard}>
                            <Ionicons
                                name="alert-circle-outline"
                                size={40}
                                color="#94A3B8"
                            />
                            <Text style={styles.emptyTitle}>
                                No cancellation requests
                            </Text>
                            <Text style={styles.emptyText}>
                                Customer cancellation requests will appear here.
                            </Text>
                        </View>
                    ) : (
                        cancellationRequests.map(booking => (

                            <View key={booking._id} style={styles.card}>

                                <View style={styles.cardHeader}>
                                    <View style={[styles.serviceIcon, styles.cancelIcon]}>
                                        <Ionicons
                                            name="alert-circle-outline"
                                            size={23}
                                            color="#DC2626"
                                        />
                                    </View>

                                    <View style={styles.serviceInfo}>
                                        <Text style={styles.bookingTitle}>
                                            {booking.service?.name || booking.serviceName}
                                        </Text>
                                        <Text style={styles.bookingId}>
                                            Cancellation request
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.divider} />

                                <View style={styles.detailRow}>
                                    <Ionicons name="person-outline" size={17} color="#64748B" />
                                    <Text style={styles.detailText}>
                                        {booking.customer?.name || 'N/A'}
                                    </Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Ionicons name="calendar-outline" size={17} color="#64748B" />
                                    <Text style={styles.detailText}>
                                        {formatDate(booking.bookingDate)}
                                    </Text>
                                </View>

                                <View style={styles.cancellationNotice}>
                                    <Text style={styles.cancellationNoticeText}>
                                        Customer has requested to cancel this booking.
                                    </Text>
                                </View>

                                <View style={styles.buttonRow}>

                                    <Pressable
                                        style={styles.acceptButton}
                                        onPress={() => handleCancellationAction(booking._id, 'approve')}
                                    >
                                        <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                                        <Text style={styles.buttonText}>Approve</Text>
                                    </Pressable>

                                    <Pressable
                                        style={styles.rejectButton}
                                        onPress={() => handleCancellationAction(booking._id, 'reject')}
                                    >
                                        <Ionicons name="close" size={18} color="#FFFFFF" />
                                        <Text style={styles.buttonText}>Reject</Text>
                                    </Pressable>

                                </View>

                            </View>
                        ))
                    )}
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
        backgroundColor: '#F8FAFC'
    },

    loadingText: {
        marginTop: 12,
        color: '#64748B',
        fontSize: 14
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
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

    refreshIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    summaryRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 10
    },

    summaryCard: {
        width: '48%',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 15,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    summaryNumber: {
        fontSize: 23,
        fontWeight: 'bold',
        color: '#0F172A',
        marginTop: 9
    },

    summaryLabel: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 3
    },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 13
    },

    sectionTitle: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#0F172A'
    },

    countText: {
        fontSize: 13,
        fontWeight: 'bold',
        color: COLORS.primary,
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        marginLeft: 9
    },

    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    serviceIcon: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center'
    },

    cancelIcon: {
        backgroundColor: '#FEF2F2'
    },

    serviceInfo: {
        flex: 1,
        marginLeft: 11
    },

    bookingTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0F172A'
    },

    bookingId: {
        fontSize: 11,
        color: '#94A3B8',
        marginTop: 4
    },

    statusBadge: {
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 20,
        maxWidth: 105
    },

    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'capitalize'
    },

    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 14
    },

    detailRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 11
    },

    detailText: {
        flex: 1,
        fontSize: 13,
        color: '#475569',
        marginLeft: 10,
        lineHeight: 19
    },

    buttonRow: {
        flexDirection: 'row',
        marginTop: 10
    },

    acceptButton: {
        flex: 1,
        backgroundColor: '#16A34A',
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginRight: 6
    },

    rejectButton: {
        flex: 1,
        backgroundColor: '#DC2626',
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginLeft: 6
    },

    completeButton: {
        backgroundColor: COLORS.primary,
        padding: 13,
        borderRadius: 10,
        marginTop: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row'
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 'bold',
        marginLeft: 5
    },

    cancellationNotice: {
        backgroundColor: '#FEF2F2',
        padding: 11,
        borderRadius: 9,
        marginTop: 3
    },

    cancellationNoticeText: {
        fontSize: 12,
        color: '#B91C1C',
        lineHeight: 18
    },

    emptyCard: {
        backgroundColor: '#FFFFFF',
        padding: 25,
        borderRadius: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    emptyTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#334155',
        marginTop: 12
    },

    emptyText: {
        fontSize: 12,
        color: '#94A3B8',
        textAlign: 'center',
        marginTop: 6,
        lineHeight: 18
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
    paddingVertical: 10,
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
