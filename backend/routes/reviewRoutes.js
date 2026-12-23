
const express = require('express');
const router = express.Router();

const {
    createReview,
    getProviderReviews,
    getMyReviews
} = require('../controllers/reviewController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/', protect, authorizeRoles('customer'), createReview);

router.get('/provider-reviews', protect, authorizeRoles('provider'), getProviderReviews);

router.get('/my-reviews', protect, authorizeRoles('customer'), getMyReviews)
module.exports = router;
