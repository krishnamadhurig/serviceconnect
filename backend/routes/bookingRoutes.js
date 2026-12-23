
const express = require('express');
const router = express.Router();

const {
    createBooking,
    getMyBookings,
    cancelBooking
} = require('../controllers/bookingController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Only logged-in customers can manage their bookings
router.post('/', protect, authorizeRoles('customer'), createBooking);

router.get('/', protect, authorizeRoles('customer'), getMyBookings);

router.patch('/:id/cancel', protect, authorizeRoles('customer'), cancelBooking);

module.exports = router;
