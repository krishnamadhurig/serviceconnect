const express=require('express');
const router=express.Router();

const {protect}=require('../middleware/authMiddleware');

const {getMyNotifications,markNotificationAsRead}=require('../controllers/notificationController');

//get login usernotification
router.get(
    '/', 
    protect,
    getMyNotifications
)

router.put('/:notificationId/read',
    protect,
    markNotificationAsRead
)
module.exports=router