const mongoose=require('mongoose');

const notificationSchema=new mongoose.Schema(
    {
        user:{
            type:mongoose.Schema.Types.ObjectId,
            ref:'User',
            required:true
        },
        title:{
            type:String,
            required:true
        },
        message:{
            type:String,
            required:true
        },
        type:{
            type:String,
            enum:[
                'booking_created',
                 'booking_accepted',
                 'booking_rejected',
                 'booking_completed',
                 'cancellation_required',
                 'cancellation_approved',
                 'cancellation_rejected'
            ],
            required:true
        },
        bookings:{
            type:mongoose.Schema.Types.ObjectId,
            ref: 'Booking'
        },
        isRead:{
            type:Boolean,
            default:false
        }
    },
    {
        timestamps:true
    }
);
module.exports=mongoose.model('Notification', notificationSchema)