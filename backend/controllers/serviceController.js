
const Service = require('../models/Service');

// Get all active services
const getServices = async (req, res) => {
    try {
        const services = await Service.find({ isActive: true });

        res.status(200).json({
            message: 'Services fetched successfully',
            services
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch services',
            error: error.message
        });
    }
};

module.exports = { getServices };
