
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Pressable,
    ActivityIndicator,
    RefreshControl,
    Alert
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';

import API from '../../src/services/api';
import COLORS from '../../src/constants/colors';

export default function NotificationsScreen() {
    const router = useRouter();

    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchNotifications = async () => {
        try {
            const response = await API.get('/notifications');
            setNotifications(response.data.notifications || []);
        } catch (error) {
            console.log(
                'Fetch notifications error:',
                error.response?.data || error.message
            );

            Alert.alert('Error', 'Unable to load notifications.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const unreadCount = notifications.filter(
        item => !item.isRead
    ).length;

    useFocusEffect(
        useCallback(() => {
            setLoading(true);
            fetchNotifications();
        }, [])
    );

    const markAsRead = async (notificationId) => {
        try {
            await API.put(`/notifications/${notificationId}/read`);

            setNotifications(previous =>
                previous.map(item =>
                    item._id === notificationId
                        ? { ...item, isRead: true }
                        : item
                )
            );
        } catch (error) {
            console.log(
                'Mark notification as read error:',
                error.response?.data || error.message
            );

            Alert.alert('Error', 'Unable to update notification.');
        }
    };

    const markAllAsRead = async () => {

        const unreadNotifications = notifications.filter(
            item => !item.isRead
        );

        if (unreadNotifications.length === 0) return;

        try {
            await Promise.all(
                unreadNotifications.map(item =>
                    API.put(`/notifications/${item._id}/read`)
                )
            );

            setNotifications(previous =>
                previous.map(item => ({
                    ...item,
                    isRead: true
                }))
            );

            Alert.alert('Success', 'All notifications marked as read.');

        } catch (error) {
            console.log(
                'Mark all as read error:',
                error.response?.data || error.message
            );

            Alert.alert(
                'Error',
                'Some notifications could not be updated. Refreshing your notifications.'
            );

            fetchNotifications();
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchNotifications();
    };

    const formatDate = (date) => {
        if (!date) return 'Date unavailable';

        return new Date(date).toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getNotificationIcon = (title = '') => {
        const value = title.toLowerCase();

        if (value.includes('cancel')) {
            return {
                name: 'close-circle-outline',
                color: '#DC2626',
                background: '#FEF2F2'
            };
        }

        if (value.includes('complete')) {
            return {
                name: 'checkmark-circle-outline',
                color: '#16A34A',
                background: '#F0FDF4'
            };
        }

        if (value.includes('accept') || value.includes('confirm')) {
            return {
                name: 'checkmark-done-circle-outline',
                color: '#2563EB',
                background: '#EFF6FF'
            };
        }

        if (value.includes('reject')) {
            return {
                name: 'alert-circle-outline',
                color: '#DC2626',
                background: '#FEF2F2'
            };
        }

        return {
            name: 'notifications-outline',
            color: '#7C3AED',
            background: '#F5F3FF'
        };
    };

    const renderNotification = ({ item }) => {

        const icon = getNotificationIcon(item.title);

        return (
            <Pressable
                style={[
                    styles.notificationCard,
                    !item.isRead && styles.unreadCard
                ]}
                onPress={() => {
                    if (!item.isRead) {
                        markAsRead(item._id);
                    }
                }}
            >

                <View style={styles.cardContent}>

                    <View style={[
                        styles.iconContainer,
                        { backgroundColor: icon.background }
                    ]}>
                        <Ionicons
                            name={icon.name}
                            size={24}
                            color={icon.color}
                        />
                    </View>

                    <View style={styles.notificationContent}>

                        <View style={styles.header}>
                            <Text style={styles.notificationTitle}>
                                {item.title}
                            </Text>

                            {!item.isRead && (
                                <View style={styles.unreadDot} />
                            )}
                        </View>

                        <Text style={styles.message}>
                            {item.message}
                        </Text>

                        <View style={styles.dateRow}>
                            <Ionicons
                                name="time-outline"
                                size={13}
                                color="#94A3B8"
                            />

                            <Text style={styles.date}>
                                {formatDate(item.createdAt)}
                            </Text>
                        </View>

                        {!item.isRead && (
                            <Text style={styles.unreadLabel}>
                                NEW · Tap to mark as read
                            </Text>
                        )}

                    </View>

                </View>

            </Pressable>
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator
                    size="large"
                    color={COLORS.primary}
                />

                <Text style={styles.loadingText}>
                    Loading notifications...
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>

            {/* Header */}
            <View style={styles.titleRow}>

                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>
                        Notifications
                    </Text>

                    <Text style={styles.subtitle}>
                        Stay updated on your activity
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

                <View style={styles.bellContainer}>
                    <Ionicons
                        name="notifications-outline"
                        size={25}
                        color={COLORS.primary}
                    />

                    {unreadCount > 0 && (
                        <View style={styles.bellBadge}>
                            <Text style={styles.bellBadgeText}>
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </Text>
                        </View>
                    )}
                </View>

            </View>

            {/* Unread Summary */}
            <View style={styles.summaryCard}>

                <View style={styles.summaryIcon}>
                    <Ionicons
                        name="mail-unread-outline"
                        size={23}
                        color={COLORS.primary}
                    />
                </View>

                <View style={styles.summaryContent}>
                    <Text style={styles.summaryNumber}>
                        {unreadCount} unread
                    </Text>

                    <Text style={styles.summaryDescription}>
                        {notifications.length} total notifications
                    </Text>
                </View>

                {unreadCount > 0 && (
                    <Pressable
                        style={styles.markAllButton}
                        onPress={markAllAsRead}
                    >
                        <Text style={styles.markAllText}>
                            Mark all read
                        </Text>
                    </Pressable>
                )}

            </View>

            {/* Notification List */}
            <View style={styles.listHeader}>
                <Text style={styles.sectionTitle}>
                    Recent Activity
                </Text>

                <Text style={styles.listCount}>
                    {notifications.length}
                </Text>
            </View>

            <FlatList
                data={notifications}
                keyExtractor={item => item._id}
                renderItem={renderNotification}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyCard}>

                        <View style={styles.emptyIcon}>
                            <Ionicons
                                name="notifications-off-outline"
                                size={38}
                                color="#94A3B8"
                            />
                        </View>

                        <Text style={styles.emptyTitle}>
                            You're all caught up!
                        </Text>

                        <Text style={styles.emptyText}>
                            You don't have any notifications right now.
                            New updates will appear here.
                        </Text>

                    </View>
                }
            />

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 20,
        paddingTop: 20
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

    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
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

    bellContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    bellBadge: {
        position: 'absolute',
        top: -5,
        right: -5,
        minWidth: 19,
        height: 19,
        paddingHorizontal: 4,
        borderRadius: 10,
        backgroundColor: '#DC2626',
        alignItems: 'center',
        justifyContent: 'center'
    },

    bellBadgeText: {
        fontSize: 10,
        color: '#FFFFFF',
        fontWeight: 'bold'
    },

    summaryCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 25
    },

    summaryIcon: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center'
    },

    summaryContent: {
        flex: 1,
        marginLeft: 12
    },

    summaryNumber: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0F172A'
    },

    summaryDescription: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 4
    },

    markAllButton: {
        paddingHorizontal: 10,
        paddingVertical: 9,
        borderRadius: 8,
        backgroundColor: '#EFF6FF'
    },

    markAllText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: COLORS.primary
    },

    listHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 13
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0F172A'
    },

    listCount: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.primary,
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 15,
        marginLeft: 9
    },

    listContent: {
        paddingBottom: 25,
        flexGrow: 1
    },

    notificationCard: {
        backgroundColor: '#FFFFFF',
        padding: 15,
        borderRadius: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    unreadCard: {
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
        backgroundColor: '#FFFFFF'
    },

    cardContent: {
        flexDirection: 'row',
        alignItems: 'flex-start'
    },

    iconContainer: {
        width: 43,
        height: 43,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12
    },

    notificationContent: {
        flex: 1
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 7
    },

    notificationTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#0F172A',
        flex: 1
    },

    unreadDot: {
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: COLORS.primary,
        marginLeft: 8
    },

    message: {
        fontSize: 13,
        color: '#475569',
        lineHeight: 19,
        marginBottom: 10
    },

    dateRow: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    date: {
        fontSize: 11,
        color: '#94A3B8',
        marginLeft: 5
    },

    unreadLabel: {
        fontSize: 10,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginTop: 9
    },

    emptyCard: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        padding: 30,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginTop: 5
    },

    emptyIcon: {
        width: 75,
        height: 75,
        borderRadius: 40,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center'
    },

    emptyTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#334155',
        marginTop: 15
    },

    emptyText: {
        fontSize: 13,
        color: '#94A3B8',
        textAlign: 'center',
        lineHeight: 20,
        marginTop: 7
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
