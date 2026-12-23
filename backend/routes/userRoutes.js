
const express = require('express');
const router = express.Router();

const {
    createUser,
    loginUser,
    getProfile,
    updateUser,
    getProviderDashboard
} = require('../controllers/userController');

const { authorizeRoles } = require('../middleware/roleMiddleware');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', createUser);
router.post('/login', loginUser);

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateUser);

// Provider dashboard
router.get(
    '/provider-dashboard',
    protect,
    authorizeRoles('provider'),
    getProviderDashboard
);

module.exports = router;
