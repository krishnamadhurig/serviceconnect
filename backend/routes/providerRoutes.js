const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const {
    registerProvider,
    getProviderDashboard,
    updateProviderAvailability,
    getProviderBookings,
    acceptBooking,
    rejectBooking,
    completeBooking,
    getCancellationRequests,
    reviewCancellationRequest
} = require('../controllers/providerController');
router.post('/register-provider', registerProvider);

router.get(
    '/provider-dashboard',
    protect,
    authorizeRoles('provider'),
    getProviderDashboard
);

router.get(
    '/provider-bookings',
    protect,
    authorizeRoles('provider'),
    getProviderBookings
);

router.get(
    '/cancellation-requests',
    protect,
    authorizeRoles('provider'),
    getCancellationRequests
);

router.put(
    '/accept-booking/:bookingId',
    protect,
    authorizeRoles('provider'),
    acceptBooking
);

router.put(
    '/reject-booking/:bookingId',
    protect,
    authorizeRoles('provider'),
    rejectBooking
);

router.put(
    '/complete-booking/:bookingId',
    protect,
    authorizeRoles('provider'),
    completeBooking
);

router.put(
    '/review-cancellation/:bookingId',
    protect,
    authorizeRoles('provider'),
    reviewCancellationRequest
);

router.put(
    '/availability',
    protect,
    authorizeRoles('provider'),
    updateProviderAvailability
);

module.exports = router;