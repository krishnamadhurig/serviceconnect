const mongoose=require('mongoose');

const userSchema=new mongoose.Schema(
    {
        name:{
            type:String,
            required: true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            trim:true,
            lowercase:true,
            unique:true
        },
        password:{
            type:String,
            required:true,
            select:false
        },
        role:{
            type:String,
            enum:['customer', 'provider'],
            default: 'customer'
        },
        //provide profile fields
        phone:{
            type:String,
            trim:true
        },
        experience:{
            type:Number,
            min:0
        },
        address:{
            type:String,
            trim:true
        },
        services:[
            {
                type:mongoose.Schema.Types.ObjectId,
                ref:'Service'
            }
        ],
        description:{
            type:String,
            trim:true
        },
        isAvailable:{
            type:Boolean,
            default: true
        }

    },
    {
        timestamps:true
    }
)

const User=mongoose.model('User', userSchema)
module.exports=User