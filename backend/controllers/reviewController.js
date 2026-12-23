
const Review = require('../models/Review');
const Booking = require('../models/Booking');

// Customer submits a review
const createReview = async (req, res) => {
    try {
        const { bookingId, rating, comment } = req.body;

        if (!bookingId || !rating) {
            return res.status(400).json({
                message: 'Booking ID and rating are required'
            });
        }

        if (!Number.isInteger(Number(rating)) ||
            Number(rating) < 1 ||
            Number(rating) > 5) {
            return res.status(400).json({
                message: 'Rating must be between 1 and 5'
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            customer: req.user.id,
            status: 'completed'
        });

        if (!booking) {
            return res.status(404).json({
                message: 'Completed booking not found'
            });
        }

        if (!booking.provider) {
            return res.status(400).json({
                message: 'This booking has no assigned provider'
            });
        }

        const existingReview = await Review.findOne({
            booking: bookingId
        });

        if (existingReview) {
            return res.status(400).json({
                message: 'You have already reviewed this booking'
            });
        }

        const review = await Review.create({
            customer: req.user.id,
            provider: booking.provider,
            booking: booking._id,
            service: booking.service,
            rating: Number(rating),
            comment: comment || ''
        });

        return res.status(201).json({
            message: 'Review submitted successfully',
            review
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: 'You have already reviewed this booking'
            });
        }

        console.log('Create review error:', error);

        return res.status(500).json({
            message: 'Server error while submitting review'
        });
    }
};

// Get reviews received by the logged-in provider
const getProviderReviews = async (req, res) => {
    try {
        const reviews = await Review.find({
            provider: req.user.id
        })
            .populate('customer', 'name')
            .populate('service', 'name icon')
            .sort({ createdAt: -1 });

        const totalReviews = reviews.length;

        const averageRating = totalReviews
            ? reviews.reduce((total, review) => total + review.rating, 0) / totalReviews
            : 0;

        return res.status(200).json({
            totalReviews,
            averageRating: Number(averageRating.toFixed(1)),
            reviews
        });

    } catch (error) {
        console.log('Get provider reviews error:', error);

        return res.status(500).json({
            message: 'Server error while fetching reviews'
        });
    }
};

// Get reviews submitted by the logged-in customer
const getMyReviews = async (req, res) => {
    try {
        const reviews = await Review.find({
            customer: req.user.id
        }).select('booking rating comment createdAt');

        return res.status(200).json({
            reviews
        });

    } catch (error) {
        console.log('Get customer reviews error:', error);

        return res.status(500).json({
            message: 'Server error while fetching your reviews'
        });
    }
};


module.exports = {
    createReview,
    getProviderReviews,
    getMyReviews
};
