
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    Pressable,
    RefreshControl,
    Alert
} from 'react-native';

import { useState, useCallback } from 'react';
import { useFocusEffect , useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import API from '../../src/services/api';
import COLORS from '../../src/constants/colors';

export default function BookingsScreen() {
    const router=useRouter()
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [ratingBookingId, setRatingBookingId] = useState(null);
    const [selectedRating, setSelectedRating] = useState(0);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewedBookings, setReviewedBookings] = useState([]);
    const [submittingReview, setSubmittingReview] = useState(false);

    const fetchBookings = async () => {
        try {
            setError('');
            const response = await API.get('/bookings');
            setBookings(response.data.bookings || []);
        } catch (err) {
            console.log('Fetch bookings error:', err.response?.data || err.message);
            setError(err.response?.data?.message || 'Failed to load bookings.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchMyReviews = async () => {
        try {
            const response = await API.get('/reviews/my-reviews');

            const bookingIds = (response.data.reviews || []).map(
                (review) => review.booking
            );

            setReviewedBookings(bookingIds);
        } catch (err) {
            console.log('Fetch reviews error:', err.response?.data || err.message);
        }
    };

    useFocusEffect(
        useCallback(() => {
            setLoading(true);
            fetchBookings();
            fetchMyReviews();
        }, [])
    );

    const handleRefresh = () => {
        setRefreshing(true);
        fetchBookings();
        fetchMyReviews();
    };

    const formatDate = (date) => {
        if (!date) return 'Date not available';

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getStatusStyle = (status) => {
        const stylesByStatus = {
            pending: { backgroundColor: '#FEF3C7', color: '#B45309' },
            confirmed: { backgroundColor: '#DBEAFE', color: '#1D4ED8' },
            completed: { backgroundColor: '#DCFCE7', color: '#15803D' },
            cancelled: { backgroundColor: '#FEE2E2', color: '#DC2626' },
            rejected: { backgroundColor: '#FEE2E2', color: '#DC2626' },
            cancellation_requested: {
                backgroundColor: '#F3E8FF',
                color: '#7E22CE'
            }
        };

        return stylesByStatus[status] || {
            backgroundColor: '#F1F5F9',
            color: '#475569'
        };
    };

    const handleCancelBooking = (bookingId) => {
        Alert.alert(
            'Cancel Booking',
            'Are you sure you want to cancel this booking?',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    onPress: async () => {
                        try {
                            const response = await API.patch(
                                `/bookings/${bookingId}/cancel`
                            );

                            Alert.alert('Cancellation', response.data.message);
                            fetchBookings();
                        } catch (err) {
                            Alert.alert(
                                'Cancellation Failed',
                                err.response?.data?.message ||
                                'Unable to cancel booking.'
                            );
                        }
                    }
                }
            ]
        );
    };

    const handleSubmitReview = async (bookingId) => {
        if (selectedRating === 0) {
            Alert.alert('Rating Required', 'Please select a rating.');
            return;
        }

        try {
            setSubmittingReview(true);

            const response = await API.post('/reviews', {
                bookingId,
                rating: selectedRating,
                comment: reviewComment.trim()
            });

            Alert.alert('Success', response.data.message);

            setReviewedBookings((previous) => [...previous, bookingId]);
            setRatingBookingId(null);
            setSelectedRating(0);
            setReviewComment('');
        } catch (err) {
            Alert.alert(
                'Review Failed',
                err.response?.data?.message || 'Unable to submit review.'
            );
        } finally {
            setSubmittingReview(false);
        }
    };

    const renderInfoRow = (icon, label, value) => (
        <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
                <Ionicons name={icon} size={17} color="#2563EB" />
            </View>

            <View style={styles.infoContent}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.value}>{value || 'Not available'}</Text>
            </View>
        </View>
    );

    const renderBooking = ({ item }) => {
        const serviceName =
            item.serviceName || item.service?.name || 'Service';

        const statusStyle = getStatusStyle(item.status);

        return (
            <View style={styles.bookingCard}>
                <View style={styles.cardHeader}>
                    <View style={styles.serviceIcon}>
                        <Text style={styles.serviceEmoji}>
                            {item.service?.icon || '🔧'}
                        </Text>
                    </View>

                    <View style={styles.serviceDetails}>
                        <Text style={styles.serviceName}>{serviceName}</Text>
                        <Text style={styles.bookingId}>
                            Booking #{item._id?.slice(-6).toUpperCase()}
                        </Text>
                    </View>

                    <View style={[
                        styles.statusBadge,
                        { backgroundColor: statusStyle.backgroundColor }
                    ]}>
                        <Text style={[
                            styles.statusText,
                            { color: statusStyle.color }
                        ]}>
                            {(item.status || 'pending')
                                .replace('_', ' ')
                                .toUpperCase()}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardDivider} />

                {renderInfoRow(
                    'calendar-outline',
                    'Booking Date',
                    formatDate(item.bookingDate)
                )}

                {renderInfoRow(
                    'time-outline',
                    'Booking Time',
                    item.bookingTime
                )}

                {renderInfoRow(
                    'location-outline',
                    'Service Address',
                    item.address
                )}

                {item.instructions ? (
                    <View style={styles.instructionsBox}>
                        <Text style={styles.instructionsTitle}>
                            Special Instructions
                        </Text>
                        <Text style={styles.instructionsText}>
                            {item.instructions}
                        </Text>
                    </View>
                ) : null}

                {item.status !== 'cancelled' &&
                    item.status !== 'completed' &&
                    item.status !== 'rejected' &&
                    item.status !== 'cancellation_requested' && (
                        <Pressable
                            style={styles.cancelButton}
                            onPress={() => handleCancelBooking(item._id)}
                        >
                            <Ionicons
                                name="close-circle-outline"
                                size={19}
                                color="#DC2626"
                            />
                            <Text style={styles.cancelButtonText}>
                                Cancel Booking
                            </Text>
                        </Pressable>
                    )}

                {item.status === 'completed' && (
                    <View style={styles.reviewSection}>
                        {reviewedBookings.includes(item._id) ? (
                            <View style={styles.reviewSubmitted}>
                                <Ionicons
                                    name="checkmark-circle"
                                    size={20}
                                    color="#16A34A"
                                />
                                <Text style={styles.reviewSubmittedText}>
                                    Review submitted
                                </Text>
                            </View>
                        ) : (
                            <>
                                <Pressable
                                    style={styles.rateButton}
                                    onPress={() => {
                                        setRatingBookingId(
                                            ratingBookingId === item._id
                                                ? null
                                                : item._id
                                        );
                                        setSelectedRating(0);
                                        setReviewComment('');
                                    }}
                                >
                                    <Ionicons
                                        name="star-outline"
                                        size={19}
                                        color="#FFFFFF"
                                    />
                                    <Text style={styles.rateButtonText}>
                                        {ratingBookingId === item._id
                                            ? 'Close Review'
                                            : 'Rate Your Experience'}
                                    </Text>
                                </Pressable>

                                {ratingBookingId === item._id && (
                                    <View style={styles.reviewForm}>
                                        <Text style={styles.reviewTitle}>
                                            How was your service?
                                        </Text>

                                        <Text style={styles.reviewSubtitle}>
                                            Select your rating
                                        </Text>

                                        <View style={styles.stars}>
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Pressable
                                                    key={star}
                                                    onPress={() =>
                                                        setSelectedRating(star)
                                                    }
                                                >
                                                    <Text style={[
                                                        styles.star,
                                                        {
                                                            color:
                                                                star <= selectedRating
                                                                    ? '#F59E0B'
                                                                    : '#CBD5E1'
                                                        }
                                                    ]}>
                                                        ★
                                                    </Text>
                                                </Pressable>
                                            ))}
                                        </View>

                                        <TextInput
                                            style={styles.commentInput}
                                            placeholder="Write your feedback (optional)"
                                            placeholderTextColor="#94A3B8"
                                            value={reviewComment}
                                            onChangeText={setReviewComment}
                                            multiline
                                            maxLength={500}
                                        />

                                        <Pressable
                                            style={[
                                                styles.submitReviewButton,
                                                submittingReview &&
                                                styles.disabledButton
                                            ]}
                                            disabled={submittingReview}
                                            onPress={() =>
                                                handleSubmitReview(item._id)
                                            }
                                        >
                                            <Text style={styles.submitReviewText}>
                                                {submittingReview
                                                    ? 'Submitting...'
                                                    : 'Submit Review'}
                                            </Text>
                                        </Pressable>
                                    </View>
                                )}
                            </>
                        )}
                    </View>
                )}
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.message}>
                    Loading your bookings...
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
   <View style={styles.header}>
    <Pressable
        style={styles.backButton}
        onPress={() => router.replace('/(tabs)/home')}
    >
        <Ionicons name="arrow-back" size={22} color="#0F172A" />
    </Pressable>

    <View style={styles.headerTitle}>
        <Text style={styles.heading}>My Bookings</Text>
        <Text style={styles.subtitle}>
            Track and manage your services
        </Text>
    </View>

    <View style={styles.countBadge}>
        <Ionicons name="receipt-outline" size={20} color="#2563EB" />
        <Text style={styles.countText}>{bookings.length}</Text>
    </View>
</View>

            {error ? (
                <View style={styles.center}>
                    <Ionicons
                        name="cloud-offline-outline"
                        size={45}
                        color="#DC2626"
                    />
                    <Text style={styles.error}>{error}</Text>

                    <Pressable
                        style={styles.retryButton}
                        onPress={() => {
                            setLoading(true);
                            fetchBookings();
                        }}
                    >
                        <Text style={styles.retryText}>Try Again</Text>
                    </Pressable>
                </View>
            ) : (
                <FlatList
                    data={bookings}
                    keyExtractor={(item) => item._id}
                    renderItem={renderBooking}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={[COLORS.primary]}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <View style={styles.emptyIcon}>
                                <Ionicons
                                    name="calendar-outline"
                                    size={42}
                                    color="#2563EB"
                                />
                            </View>

                            <Text style={styles.emptyTitle}>
                                No bookings yet
                            </Text>

                            <Text style={styles.emptyText}>
                                Your service bookings will appear here.
                                Start by exploring our available services.
                            </Text>
                        </View>
                    }
                    contentContainerStyle={
                        bookings.length === 0
                            ? styles.emptyList
                            : styles.list
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 18,
        paddingTop: 18
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20
    },
    backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10
},

headerTitle: {
    flex: 1
},

    heading: {
        fontSize: 27,
        fontWeight: '800',
        color: '#0F172A'
    },

    subtitle: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 5
    },

    countBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 13,
        paddingVertical: 10,
        borderRadius: 12,
        gap: 7
    },

    countText: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1D4ED8'
    },

    bookingCard: {
        backgroundColor: '#FFFFFF',
        padding: 17,
        borderRadius: 18,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        elevation: 2
    },

    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    serviceIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center'
    },

    serviceEmoji: {
        fontSize: 24
    },

    serviceDetails: {
        flex: 1,
        marginLeft: 11
    },

    serviceName: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0F172A'
    },

    bookingId: {
        fontSize: 11,
        color: '#94A3B8',
        marginTop: 4
    },

    statusBadge: {
        paddingHorizontal: 9,
        paddingVertical: 7,
        borderRadius: 8,
        marginLeft: 5
    },

    statusText: {
        fontSize: 9,
        fontWeight: '800'
    },

    cardDivider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 16
    },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15
    },

    infoIcon: {
        width: 34,
        height: 34,
        borderRadius: 10,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 11
    },

    infoContent: {
        flex: 1
    },

    label: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600'
    },

    value: {
        fontSize: 14,
        color: '#334155',
        fontWeight: '600',
        marginTop: 3
    },

    instructionsBox: {
        backgroundColor: '#F8FAFC',
        padding: 12,
        borderRadius: 10,
        marginBottom: 12
    },

    instructionsTitle: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '700',
        marginBottom: 5
    },

    instructionsText: {
        fontSize: 13,
        color: '#334155',
        lineHeight: 19
    },

    cancelButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FEF2F2',
        padding: 13,
        borderRadius: 11,
        marginTop: 5
    },

    cancelButtonText: {
        color: '#DC2626',
        fontSize: 14,
        fontWeight: '700'
    },

    reviewSection: {
        marginTop: 8
    },

    rateButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#2563EB',
        padding: 13,
        borderRadius: 11
    },

    rateButtonText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 14
    },

    reviewForm: {
        marginTop: 13,
        padding: 14,
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    reviewTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0F172A'
    },

    reviewSubtitle: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 5
    },

    stars: {
        flexDirection: 'row',
        marginVertical: 10,
        gap: 8
    },

    star: {
        fontSize: 35
    },

    commentInput: {
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        padding: 12,
        minHeight: 85,
        textAlignVertical: 'top',
        backgroundColor: '#FFFFFF',
        fontSize: 13,
        color: '#334155'
    },

    submitReviewButton: {
        backgroundColor: '#16A34A',
        padding: 13,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 12
    },

    submitReviewText: {
        color: '#FFFFFF',
        fontWeight: '800'
    },

    disabledButton: {
        opacity: 0.6
    },

    reviewSubmitted: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        backgroundColor: '#F0FDF4',
        padding: 13,
        borderRadius: 10
    },

    reviewSubmittedText: {
        color: '#15803D',
        fontWeight: '700',
        fontSize: 13
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25
    },

    message: {
        marginTop: 12,
        color: '#64748B',
        fontSize: 14
    },

    error: {
        color: '#DC2626',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 12
    },

    retryButton: {
        backgroundColor: '#2563EB',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 10,
        marginTop: 15
    },

    retryText: {
        color: '#FFFFFF',
        fontWeight: '700'
    },

    emptyList: {
        flexGrow: 1
    },

    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 25
    },

    emptyIcon: {
        width: 85,
        height: 85,
        borderRadius: 25,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 18
    },

    emptyTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 8
    },

    emptyText: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 21
    },

    list: {
        paddingBottom: 25
    }
});
