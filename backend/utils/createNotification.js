
const Notification = require('../models/Notification');

const createNotification = async ({ user, title, message, type, booking }) => {
    try {
        await Notification.create({
            user,
            title,
            message,
            type,
            bookings: booking
        });

    } catch (error) {
        console.log('Notification creation error:', error);
    }
};

module.exports = createNotification;
