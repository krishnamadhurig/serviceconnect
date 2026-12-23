const Notification=require('../models/Notification');

//get notifications of logged_in user
const getMyNotifications=async(req,res)=>{
    try{
const notifications=await Notification.find({
    user:req.user.id
})
.populate('bookings')
.sort({createdAt: -1});

res.status(200).json({
    message: 'Notifications fetched successfully',
    count: notifications.length,
    notifications
})
}catch(error){
    console.log('Notification error:', error);

    res.status(500).json({
        message: 'Failed to fetch notifications'
    })
}
}
//mark notifications as read
const markNotificationAsRead=async(req,res)=>{
    try{
        const {notificationId}=req.params;
        const notification=await Notification.findOneAndUpdate(
            {
                _id: notificationId,
                user:req.user.id
            },
            {
                isRead: true
            },
            {
                new: true
            }
        );
        if(!notification){
            return res.status(404).json({
                message: 'Notification not found'
            })
        }
        res.status(200).json({
            message: 'Notification marked as read',
            notification
        });

    } catch(error){
        console.log('Mark notification error:', error);

        res.status(500).json({
            message: 'Failed to update notification'
        })
    }
}

module.exports={
    getMyNotifications,
    markNotificationAsRead
}
