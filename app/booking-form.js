
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    Pressable,
    Alert,
    ScrollView
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import DateTimePicker from '@react-native-community/datetimepicker';
import API from '../src/services/api';

export default function BookingFormScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    const name = Array.isArray(params.name)
        ? params.name[0]
        : params.name;

    const serviceId = Array.isArray(params.serviceId)
        ? params.serviceId[0]
        : params.serviceId;

    const [date, setDate] = useState(null);
    const [time, setTime] = useState(null);
    const [address, setAddress] = useState('');
    const [instructions, setInstructions] = useState('');

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [loading, setLoading] = useState(false);

    const formatTime = (selectedTime) => {
        return selectedTime.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const handleBooking = async () => {
        if (!serviceId || !date || !time || !address.trim()) {
            Alert.alert(
                'Missing Details',
                'Please enter date, time and address.'
            );
            return;
        }

        const selectedDateTime = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            time.getHours(),
            time.getMinutes()
        );

        if (selectedDateTime <= new Date()) {
            Alert.alert(
                'Invalid Booking Time',
                'Please select a future date and time.'
            );
            return;
        }

        try {
            setLoading(true);

            const bookingData = {
                service: serviceId,

                bookingDate: new Date(
                    date.getFullYear(),
                    date.getMonth(),
                    date.getDate()
                ).toISOString(),

                bookingTime: formatTime(time),
                address: address.trim(),
                instructions: instructions.trim()
            };

            const response = await API.post('/bookings', bookingData);

            Alert.alert(
                'Booking Successful',
                response.data.message,
                [
                    {
                        text: 'OK',
                        onPress: () => router.back()
                    }
                ]
            );
        } catch (error) {
            console.log(
                'Booking error:',
                error.response?.data || error.message
            );

            Alert.alert(
                'Booking Failed',
                error.response?.data?.message ||
                'Unable to create booking. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Ionicons
                        name="arrow-back"
                        size={21}
                        color="#0F172A"
                    />
                    <Text style={styles.backText}>Back</Text>
                </Pressable>

                <Text style={styles.title}>Book Your Service</Text>

                <Text style={styles.subtitle}>
                    Just a few details and you're ready to go.
                </Text>

                {/* Selected Service */}
                <View style={styles.serviceCard}>
                    <View style={styles.serviceIcon}>
                        <Ionicons
                            name="home-outline"
                            size={25}
                            color="#2563EB"
                        />
                    </View>

                    <View style={styles.serviceDetails}>
                        <Text style={styles.serviceLabel}>
                            SELECTED SERVICE
                        </Text>
                        <Text style={styles.serviceName}>
                            {name || 'Home Service'}
                        </Text>
                    </View>

                    <Ionicons
                        name="checkmark-circle"
                        size={23}
                        color="#16A34A"
                    />
                </View>

                {/* Appointment Details */}
                <View style={styles.section}>
                    <View style={styles.sectionHeading}>
                        <Ionicons
                            name="calendar-outline"
                            size={21}
                            color="#2563EB"
                        />
                        <Text style={styles.sectionTitle}>
                            Appointment Details
                        </Text>
                    </View>

                    <Text style={styles.label}>Booking Date *</Text>

                    <Pressable
                        style={styles.input}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Ionicons
                            name="calendar"
                            size={20}
                            color="#64748B"
                        />

                        <Text style={[
                            styles.inputText,
                            !date && styles.placeholder
                        ]}>
                            {date
                                ? date.toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                })
                                : 'Select booking date'}
                        </Text>

                        <Ionicons
                            name="chevron-down"
                            size={19}
                            color="#94A3B8"
                        />
                    </Pressable>

                    {showDatePicker && (
                        <DateTimePicker
                            value={date || new Date()}
                            mode="date"
                            display="default"
                            minimumDate={new Date()}
                            onChange={(event, selectedDate) => {
                                setShowDatePicker(false);

                                if (event.type === 'set' && selectedDate) {
                                    setDate(selectedDate);
                                }
                            }}
                        />
                    )}

                    <Text style={styles.label}>Booking Time *</Text>

                    <Pressable
                        style={styles.input}
                        onPress={() => setShowTimePicker(true)}
                    >
                        <Ionicons
                            name="time-outline"
                            size={20}
                            color="#64748B"
                        />

                        <Text style={[
                            styles.inputText,
                            !time && styles.placeholder
                        ]}>
                            {time
                                ? formatTime(time)
                                : 'Select booking time'}
                        </Text>

                        <Ionicons
                            name="chevron-down"
                            size={19}
                            color="#94A3B8"
                        />
                    </Pressable>

                    {showTimePicker && (
                        <DateTimePicker
                            value={time || new Date()}
                            mode="time"
                            display="default"
                            onChange={(event, selectedTime) => {
                                setShowTimePicker(false);

                                if (event.type === 'set' && selectedTime) {
                                    setTime(selectedTime);
                                }
                            }}
                        />
                    )}
                </View>

                {/* Address Details */}
                <View style={styles.section}>
                    <View style={styles.sectionHeading}>
                        <Ionicons
                            name="location-outline"
                            size={21}
                            color="#2563EB"
                        />
                        <Text style={styles.sectionTitle}>
                            Service Location
                        </Text>
                    </View>

                    <Text style={styles.label}>Full Address *</Text>

                    <View style={styles.addressInput}>
                        <TextInput
                            style={styles.addressText}
                            placeholder="Enter your complete home address"
                            placeholderTextColor="#94A3B8"
                            value={address}
                            onChangeText={setAddress}
                            multiline
                        />
                    </View>

                    <Text style={styles.label}>
                        Additional Instructions
                    </Text>

                    <TextInput
                        style={styles.textArea}
                        placeholder="Any specific instructions for the service provider? (Optional)"
                        placeholderTextColor="#94A3B8"
                        value={instructions}
                        onChangeText={setInstructions}
                        multiline
                        maxLength={500}
                    />

                    <Text style={styles.characterCount}>
                        {instructions.length}/500
                    </Text>
                </View>

                {/* Booking Note */}
                <View style={styles.noteCard}>
                    <Ionicons
                        name="information-circle-outline"
                        size={21}
                        color="#2563EB"
                    />
                    <Text style={styles.noteText}>
                        Please check your date, time and address before
                        confirming your booking.
                    </Text>
                </View>

                {/* Confirm Button */}
                <Pressable
                    style={[
                        styles.bookButton,
                        loading && styles.disabledButton
                    ]}
                    onPress={handleBooking}
                    disabled={loading}
                >
                    <Text style={styles.bookButtonText}>
                        {loading ? 'Creating Booking...' : 'Confirm Booking'}
                    </Text>

                    {!loading && (
                        <Ionicons
                            name="arrow-forward"
                            size={20}
                            color="#FFFFFF"
                        />
                    )}
                </Pressable>
            </ScrollView>
        </View>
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

    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 13,
        paddingVertical: 10,
        borderRadius: 11,
        marginTop: 25,
        marginBottom: 22
    },

    backText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginLeft: 7
    },

    title: {
        fontSize: 27,
        fontWeight: '800',
        color: '#0F172A'
    },

    subtitle: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 7,
        marginBottom: 20
    },

    serviceCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DBEAFE',
        padding: 15,
        borderRadius: 15,
        marginBottom: 20
    },

    serviceIcon: {
        width: 47,
        height: 47,
        borderRadius: 13,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center'
    },

    serviceDetails: {
        flex: 1,
        marginLeft: 12
    },

    serviceLabel: {
        fontSize: 10,
        color: '#1D4ED8',
        fontWeight: '800',
        letterSpacing: 1
    },

    serviceName: {
        fontSize: 17,
        fontWeight: '800',
        color: '#1E3A8A',
        marginTop: 4
    },

    section: {
        backgroundColor: '#FFFFFF',
        padding: 17,
        borderRadius: 17,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },

    sectionHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18,
        gap: 9
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: '#0F172A'
    },

    label: {
        fontSize: 13,
        fontWeight: '700',
        color: '#334155',
        marginBottom: 8,
        marginTop: 5
    },

    input: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 11,
        paddingHorizontal: 13,
        paddingVertical: 15,
        marginBottom: 17,
        gap: 11
    },

    inputText: {
        flex: 1,
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '600'
    },

    placeholder: {
        color: '#94A3B8',
        fontWeight: '400'
    },

    addressInput: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 11,
        paddingHorizontal: 13,
        marginBottom: 17
    },

    addressText: {
        minHeight: 75,
        paddingVertical: 12,
        fontSize: 14,
        color: '#0F172A',
        textAlignVertical: 'top'
    },

    textArea: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 11,
        padding: 13,
        minHeight: 100,
        fontSize: 14,
        color: '#0F172A',
        textAlignVertical: 'top'
    },

    characterCount: {
        fontSize: 11,
        color: '#94A3B8',
        textAlign: 'right',
        marginTop: 6
    },

    noteCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        padding: 13,
        borderRadius: 12,
        marginBottom: 17,
        gap: 9
    },

    noteText: {
        flex: 1,
        fontSize: 12,
        color: '#1E40AF',
        lineHeight: 18
    },

    bookButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        backgroundColor: '#2563EB',
        padding: 16,
        borderRadius: 13
    },

    disabledButton: {
        opacity: 0.6
    },

    bookButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800'
    }
});
