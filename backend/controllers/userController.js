const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt=require('jsonwebtoken')
const Service=require('../models/Service');
const { default: mongoose } = require('mongoose');

const createUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Please provide name, email, and password'
            })
        }


        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            })
        };

const hasedPassword=await bcrypt.hash(password, 10);


        const user = await User.create({
            name,
            email,
            password:hasedPassword,
            role:'customer'
        });
        res.status(201).json({
            message: 'Registration successful',
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        })

    } catch (error) {
        console.log('Registration error:', error)
        res.status(500).json({
            message: 'Registration failed',
            error: error.message
        })
    }
}


const loginUser=async(req,res)=>{
    try{
        const {email, password}=req.body;

        if(!email || !password){
            return res.status(400).json({
                message:'Please provide email and password'
            })
        }
        const user=await User.findOne({
            email:email.toLowerCase().trim()
        }).select('+password');

        if(!user){
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        const isMatch=await bcrypt.compare(
            password,
            user.password
        );
        if(!isMatch){
            return res.status(401).json({
                message:'Invalid email or password'
            })
        }

        const token=jwt.sign(
            {
                id:user._id,
                role:user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        res.status(200).json({
            message:'Login successful',
            token,
            user:{
                id: user._id,
                name:user.name,
                email: user.email,
                role:user.role
            }
        })
    }catch(error){
        res.status(500).json({
            message: 'Login failed',
            error: error.message
        })
    }
}

const getProfile=async(req,res)=>{
    try{
        const user=await User.findById(req.user.id)
        .select('-password');

        if(!user){
            return res.status(404).json({
                message: 'User not found'
            });
        }
        res.status(200).json({
            message: 'Profile fetched successfully', user
        })
    }catch(error){
        res.status(500).json({
            message: 'Failed to fetch profile',
            error: error.message
        })
    }
}

const getProviderDashboard=(req,res)=>{
    res.status(200).json({
        message: 'Welcome to Provider Dashboard',
        user: req.user
    })
}
const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');

        res.status(200).json({
            message: 'Users fetched Successfully',
            users
        })
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch users',
            error: error.message
        })
    }
}


const updateUser = async (req, res) => {
    try {
        const { name, phone, address, experience, description } = req.body;

        const updateFields = {};

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    message: 'Name cannot be empty'
                });
            }
            updateFields.name = name.trim();
        }

        if (phone !== undefined) {
            updateFields.phone = phone.trim();
        }

        if (address !== undefined) {
            updateFields.address = address.trim();
        }

        // Only providers can update provider-specific fields
        if (req.user.role === 'provider') {
            if (experience !== undefined) {
                const parsedExperience = Number(experience);

                if (!Number.isFinite(parsedExperience) || parsedExperience < 0) {
                    return res.status(400).json({
                        message: 'Experience must be a valid non-negative number'
                    });
                }

                updateFields.experience = parsedExperience;
            }

            if (description !== undefined) {
                updateFields.description = description.trim();
            }
        }

        if (Object.keys(updateFields).length === 0) {
            return res.status(400).json({
                message: 'No valid profile fields provided'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updateFields },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'Profile updated successfully',
            user: updatedUser
        });

    } catch (error) {
        console.log('Profile update error:', error);

        res.status(500).json({
            message: 'Failed to update profile',
            error: error.message
        });
    }
};


const deleteUser = async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(
            req.params.id
        );
        if (!deleteUser) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        res.status(200).json({
            message: 'User deleted successfully'
        })
    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete user',
            error: error.message
        })
    }
}
module.exports = { createUser,loginUser,getProfile, getProviderDashboard,getUsers, updateUser, deleteUser }