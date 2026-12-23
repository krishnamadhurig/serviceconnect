const Booking = require('../models/Booking');
const Service = require('../models/Service');
const User = require('../models/User');
const createNotification = require('../utils/createNotification');

//create a new booking
const createBooking = async (req, res) => {
    try {
        const {
            service, bookingDate, bookingTime, address, instructions
        } = req.body;

        //validate required fields
        if (
            !service ||
            !bookingDate ||
            !bookingTime ||
            typeof address !== 'string' ||
            !address.trim()
        ) {
            return res.status(400).json({
                message: 'Please provide all required booking details'
            });
        }

        if (!/^\d{1,2}:\d{2}\s(AM|PM)$/i.test(bookingTime.trim())) {
            return res.status(400).json({
                message: 'Please provide a valid booking time'
            });
        }

        if (Number.isNaN(new Date(bookingDate).getTime())) {
            return res.status(400).json({
                message: 'Please provide a valid booking date'
            });
        }

        // Convert the selected date into an IST date
        const datePart = new Date(bookingDate).toLocaleDateString('en-CA', {
            timeZone: 'Asia/Kolkata'
        });

        // Parse the selected time
        const [timePart, period] = bookingTime.trim().split(/\s+/);
        let [hours, minutes] = timePart.split(':').map(Number);

        if (
            !Number.isInteger(hours) ||
            !Number.isInteger(minutes) ||
            hours < 1 ||
            hours > 12 ||
            minutes < 0 ||
            minutes > 59
        ) {
            return res.status(400).json({
                message: 'Please provide a valid booking time'
            });
        }

        if (period.toUpperCase() === 'PM' && hours !== 12) {
            hours += 12;
        }

        if (period.toUpperCase() === 'AM' && hours === 12) {
            hours = 0;
        }

        // Build the appointment date and time in IST
        const appointmentDateTime = new Date(
            `${datePart}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00+05:30`
        );

        if (appointmentDateTime <= new Date()) {
            return res.status(400).json({
                message: 'Please select a future booking date and time'
            });
        }
        const selectedService = await Service.findOne({
            _id: service,
            isActive: true
        });

        if (!selectedService) {
            return res.status(404).json({
                message: 'Selected service not found'
            })
        }

        //create booking
        const booking = await Booking.create({
            customer: req.user.id,
            service: selectedService._id,
            serviceName: selectedService.name,
            bookingDate,
            bookingTime,
            address,
            instructions
        });
        //find available providers offering this service
        const providers = await User.find({
            role: 'provider',
            services: selectedService._id,
            isAvailable: true
        }).select('_id');
        //send notification to each provider
        await Promise.all(
            providers.map(provider =>
                createNotification({
                    user: provider._id,
                    title: 'New Booking request',
                    message: `A customer has requested ${selectedService.name} service.`,
                    type: 'booking_created',
                    booking: booking._id
                })
            )
        )
        res.status(201).json({
            message: 'Booking created successfully',
            booking
        })
    } catch (error) {
        res.status(500).json({
            message: 'Failed to create booking',
            error: error.message
        })
    }
}

//get bookings of the logged-in customer
const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            customer: req.user.id
        })
            .populate('service', 'name icon description')
            .sort({ createdAt: -1 })

        res.status(200).json({
            message: 'Bookings fetched successfully',
            count: bookings.length,
            bookings
        })
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch bookings',
            error: error.message
        })
    }
}


//cancel the booking

const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;

        const booking = await Booking.findOne({
            _id: id,
            customer: req.user.id
        });

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        // Prevent repeated or invalid cancellation
        if (
            booking.status === 'completed' ||
            booking.status === 'cancelled' ||
            booking.status === 'cancellation_requested' ||
            booking.status === 'rejected'
        ) {
            return res.status(400).json({
                message: 'This booking cannot be cancelled'
            });
        }

        // Pending booking without an assigned provider
        // can be cancelled directly, regardless of the 2-hour rule.
        if (booking.status === 'pending' && !booking.provider) {
            const updatedBooking = await Booking.findOneAndUpdate(
                {
                    _id: booking._id,
                    customer: req.user.id,
                    status: 'pending',
                    provider: null
                },
                {
                    $set: { status: 'cancelled' }
                },
                { new: true }
            );

            if (!updatedBooking) {
                return res.status(400).json({
                    message: 'Booking status changed. Please refresh and try again.'
                });
            }

            return res.status(200).json({
                message: 'Booking cancelled successfully',
                booking: updatedBooking
            });
        }

        // Only confirmed bookings with an assigned provider
        // require the 2-hour cancellation rule.
        if (booking.status !== 'confirmed' || !booking.provider) {
            return res.status(400).json({
                message: 'This booking cannot be cancelled in its current state'
            });
        }

        if (!booking.bookingTime) {
            return res.status(400).json({
                message: 'Booking time is missing'
            });
        }

        // Parse booking time
        const [timePart, period] = booking.bookingTime.trim().split(' ');

        if (!timePart || !period || !['am', 'pm'].includes(period.toLowerCase())) {
            return res.status(400).json({
                message: 'Invalid booking time format'
            });
        }

        let [hours, minutes] = timePart.split(':').map(Number);

        if (
            !Number.isInteger(hours) ||
            !Number.isInteger(minutes) ||
            hours < 1 ||
            hours > 12 ||
            minutes < 0 ||
            minutes > 59
        ) {
            return res.status(400).json({
                message: 'Invalid booking time'
            });
        }

        if (period.toLowerCase() === 'pm' && hours !== 12) {
            hours += 12;
        }

        if (period.toLowerCase() === 'am' && hours === 12) {
            hours = 0;
        }

        // Combine booking date and time
        const datePart = new Date(booking.bookingDate)
            .toLocaleDateString('en-CA', {
                timeZone: 'Asia/Kolkata'
            });

        const serviceDateTime = new Date(
            `${datePart}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00+05:30`
        );

        const currentTime = new Date();

        const hoursRemaining =
            (serviceDateTime - currentTime) / (1000 * 60 * 60);

        if (hoursRemaining <= 0) {
            return res.status(400).json({
                message: 'Service time has already passed'
            });
        }

        // More than 2 hours: cancel directly
        if (hoursRemaining > 2) {
            const updatedBooking = await Booking.findOneAndUpdate(
                {
                    _id: booking._id,
                    customer: req.user.id,
                    provider: booking.provider,
                    status: 'confirmed'
                },
                {
                    $set: { status: 'cancelled' }
                },
                { new: true }
            );

            if (!updatedBooking) {
                return res.status(400).json({
                    message: 'Booking status changed. Please refresh and try again.'
                });
            }

            await createNotification({
                user: booking.provider,
                title: 'Booking Cancelled',
                message: 'The customer has cancelled their booking.',
                type: 'cancellation_approved',
                booking: booking._id
            });

            return res.status(200).json({
                message: 'Booking cancelled successfully',
                booking:updatedBooking
            });
        }

        // Within 2 hours: provider approval required
        const updatedBooking = await Booking.findOneAndUpdate(
            {
                _id: booking._id,
                customer: req.user.id,
                provider: booking.provider,
                status: 'confirmed'
            },
            {
                $set: {
                    statusBeforeCancellationRequest: 'confirmed',
                    status: 'cancellation_requested',
                    cancellationRequestedAt: new Date()
                }
            },
            { new: true }
        );

        if (!updatedBooking) {
            return res.status(400).json({
                message: 'Booking status changed. Please refresh and try again.'
            });
        }

        await createNotification({
            user: booking.provider,
            title: 'Cancellation Request',
            message: 'A customer has requested to cancel their booking. Please review the request.',
            type: 'cancellation_required',
            booking: booking._id
        });

        return res.status(200).json({
            message: 'Cancellation request sent for provider approval',
            booking : updatedBooking
        });

    } catch (error) {
        console.log('CANCEL BOOKING ERROR:', error);

        res.status(500).json({
            message: 'Failed to cancel booking',
            error: error.message
        });
    }
};

module.exports = { createBooking, getMyBookings, cancelBooking }