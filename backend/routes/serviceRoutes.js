
const express = require('express');
const router = express.Router();

const { getServices } = require('../controllers/serviceController');

// Get all active services
router.get('/', getServices);

module.exports = router;
