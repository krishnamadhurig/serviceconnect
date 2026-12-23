
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Service',
            required: true
        },

        serviceName: {
            type: String,
            required: true
        },

        bookingDate: {
            type: Date,
            required: true
        },

        bookingTime: {
            type: String,
            required: true
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        instructions: {
            type: String,
            default: ''
        },

        status: {
            type: String,
            enum: [
                'pending',
                'confirmed',
                'completed',
                'cancelled',
                'cancellation_requested',
                'rejected'
            ],
            default: 'pending'
        },

        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        rejectedByProviders: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],

        cancellationRequestedAt: {
            type: Date
        },

        cancellationReviewedAt: {
            type: Date
        },

        cancellationReviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },

        statusBeforeCancellationRequest: {
            type: String,
            enum: ['pending', 'confirmed']
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Booking', bookingSchema);
