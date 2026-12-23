const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const User = require('../models/User');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const createNotification = require('../utils/createNotification');


const registerProvider = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            experience,
            address,
            services,
            description
        } = req.body;

        // Validate required fields
        if (
            !name ||
            !email ||
            !password ||
            !phone ||
            experience === undefined ||
            !address ||
            !Array.isArray(services) ||
            services.length === 0
        ) {
            return res.status(400).json({
                message: 'Please provide all required provider details'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            });
        }

        if (
            !name.trim() ||
            !email.trim() ||
            !phone.trim() ||
            !address.trim()
        ) {
            return res.status(400).json({
                message: 'Name, email, phone and address cannot be empty'
            });
        }

        if (
            !Number.isFinite(Number(experience)) ||
            Number(experience) < 0
        ) {
            return res.status(400).json({
                message: 'Experience must be a valid non-negative number'
            });
        }


        // Check whether email already exists
        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // Validate service IDs
        const validIds = services.every(id =>
            mongoose.Types.ObjectId.isValid(id)
        );

        if (!validIds) {
            return res.status(400).json({
                message: 'Invalid service ID'
            });
        }

        // Check services in MongoDB
        const selectedServices = await Service.find({
            _id: { $in: services },
            isActive: true
        });

        if (selectedServices.length !== new Set(services.map(String)).size) {
            return res.status(400).json({
                message: 'One or more selected services are invalid'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create provider
        const provider = await User.create({
            name,
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: 'provider',
            phone,
            experience,
            address,
            services: selectedServices.map(service => service._id),
            description,
            isAvailable: true
        });

        res.status(201).json({
            message: 'Provider registration successful',
            provider: {
                id: provider._id,
                name: provider.name,
                email: provider.email,
                role: provider.role,
                phone: provider.phone,
                experience: provider.experience,
                address: provider.address,
                services: provider.services,
                description: provider.description,
                isAvailable: provider.isAvailable
            }
        });

    } catch (error) {
        console.log('Provider registration error:', error);

        res.status(500).json({
            message: 'Provider registration failed',
            error: error.message
        });
    }
};


//getProviderDashboard
const getProviderDashboard = async (req, res) => {
    try {
        const provider = await User.findById(req.user.id)
            .select('-password')
            .populate('services', 'name description');

        if (!provider) {
            return res.status(404).json({
                message: 'Provider not found'
            });
        }

        res.status(200).json({
            message: 'Provider dashboard fetched successfully',
            provider
        });

    } catch (error) {
        console.log('Provider dashboard error:', error);

        res.status(500).json({
            message: 'Failed to fetch provider dashboard'
        });
    }
};

const updateProviderAvailability = async (req, res) => {
    try {
        const { isAvailable } = req.body;

        if (typeof isAvailable !== 'boolean') {
            return res.status(400).json({
                message: 'Please provide a valid availability status'
            });
        }

        const provider = await User.findOneAndUpdate(
            {
                _id: req.user.id,
                role: 'provider'
            },
            {
                isAvailable
            },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!provider) {
            return res.status(404).json({
                message: 'Provider not found'
            });
        }

        return res.status(200).json({
            message: isAvailable
                ? 'You are now available for bookings'
                : 'You are now unavailable for bookings',
            isAvailable: provider.isAvailable
        });

    } catch (error) {
        console.log('Update availability error:', error);

        return res.status(500).json({
            message: 'Failed to update availability'
        });
    }
};



const getProviderBookings = async (req, res) => {
    try {
        const provider = await User.findById(req.user.id);

        if (!provider) {
            return res.status(404).json({
                message: 'Provider not found'
            });
        }

        const bookingConditions = [
            {
                provider: provider._id
            }
        ];

        if (provider.isAvailable) {
            bookingConditions.push({
                provider: null,
                status: 'pending',
                rejectedByProviders: {
                    $ne: provider._id
                }
            });
        }

        const bookings = await Booking.find({
            service: { $in: provider.services },
            $or: bookingConditions
        })
            .populate('customer', 'name email phone')
            .populate('service', 'name description')
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: 'Provider bookings fetched successfully',
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.log('Provider bookings error:', error);

        res.status(500).json({
            message: 'Failed to fetch provider bookings'
        });
    }
};




const acceptBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const provider = await User.findById(req.user.id);

        if (!provider) {
            return res.status(404).json({
                message: 'Provider not found'
            });
        }

        if (!provider.isAvailable) {
            return res.status(400).json({
                message: 'You are unavailable and cannot accept new bookings'
            });
        }

        const booking = await Booking.findOneAndUpdate(
            {
                _id: bookingId,
                service: { $in: provider.services },
                provider: null,
                status: 'pending',
                rejectedByProviders: {
                    $ne: provider._id
                }
            },
            {
                provider: provider._id,
                status: 'confirmed'
            },
            {
                new: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not available or already assigned'
            });
        }

        await createNotification({
            user: booking.customer,
            title: 'Booking Confirmed',
            message: 'Your service booking has been accepted by the provider.',
            type: 'booking_accepted',
            booking: booking._id
        });

        res.status(200).json({
            message: 'Booking accepted successfully',
            booking
        });

    } catch (error) {
        console.log('Accept booking error:', error);

        res.status(500).json({
            message: 'Failed to accept booking'
        });
    }
};


const rejectBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const provider = await User.findById(req.user.id);

        if (!provider) {
            return res.status(404).json({
                message: 'Provider not found'
            });
        }

        const booking = await Booking.findOneAndUpdate(
            {
                _id: bookingId,
                service: { $in: provider.services },
                provider: null,
                status: 'pending',
                rejectedByProviders: {
                    $ne: provider._id
                }
            },
            {
                $addToSet: {
                    rejectedByProviders: provider._id
                }
            },
            {
                new: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not available or already rejected by you'
            });
        }

        res.status(200).json({
            message: 'Booking rejected successfully. Other providers can still accept it.',
            booking
        });

    } catch (error) {
        console.log('Reject booking error:', error);

        res.status(500).json({
            message: 'Failed to reject booking'
        });
    }
};

const completeBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const booking = await Booking.findOneAndUpdate(
            {
                _id: bookingId,
                provider: req.user.id,
                status: 'confirmed'
            },
            {
                status: 'completed'
            },
            {
                new: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found or cannot be completed'
            });
        }
        //notify customer
        await createNotification({
            user: booking.customer,
            title: 'Service completed',
            message: 'Your service has been marked as completed by the provider.',
            type: 'booking_completed',
            booking: booking._id
        })

        res.status(200).json({
            message: 'Service completed successfully',
            booking
        });

    } catch (error) {
        console.log('Complete booking error:', error);

        res.status(500).json({
            message: 'Failed to complete booking'
        });
    }
};

const getCancellationRequests = async (req, res) => {
    try {
        const requests = await Booking.find({
            provider: req.user.id,
            status: 'cancellation_requested'
        })
            .populate('customer', 'name email phone')
            .populate('service', 'name')
            .sort({ cancellationRequestedAt: -1 });

        res.status(200).json({
            message: 'Cancellation requests fetched successfully',
            count: requests.length,
            requests
        });

    } catch (error) {
        console.log('Cancellation requests error:', error);

        res.status(500).json({
            message: 'Failed to fetch cancellation requests'
        });
    }
};

const reviewCancellationRequest = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { decision } = req.body;

        if (!['approve', 'reject'].includes(decision)) {
            return res.status(400).json({
                message: 'Invalid decision'
            });
        }

        // Update only a pending cancellation request
        // belonging to the logged-in provider.
        const updateData = {
            status: decision === 'approve' ? 'cancelled' : 'confirmed',
            cancellationReviewedAt: new Date(),
            cancellationReviewedBy: req.user.id
        };

        const booking = await Booking.findOneAndUpdate(
            {
                _id: bookingId,
                provider: req.user.id,
                status: 'cancellation_requested'
            },
            {
                $set: updateData,
                $unset: {
                    statusBeforeCancellationRequest: 1
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                message: 'Cancellation request not found or already reviewed'
            });
        }

        const isApproved = decision === 'approve';

        await createNotification({
            user: booking.customer,
            title: isApproved
                ? 'Cancellation Approved'
                : 'Cancellation Rejected',
            message: isApproved
                ? 'Your booking cancellation request has been approved.'
                : 'Your booking cancellation request has been rejected. Your booking is active again.',
            type: isApproved
                ? 'cancellation_approved'
                : 'cancellation_rejected',
            booking: booking._id
        });

        return res.status(200).json({
            message: isApproved
                ? 'Cancellation approved successfully'
                : 'Cancellation rejected successfully',
            booking
        });

    } catch (error) {
        console.log('Review cancellation error:', error);

        return res.status(500).json({
            message: 'Failed to review cancellation request'
        });
    }
};

module.exports = {
    registerProvider,
    getProviderDashboard,
    updateProviderAvailability,
    getProviderBookings,
    acceptBooking,
    rejectBooking,
    completeBooking,
    getCancellationRequests,
    reviewCancellationRequest
};