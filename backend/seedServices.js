
require('dotenv').config();

const connectDB = require('./config/db');
const mongoose = require('mongoose');
const Service = require('./models/Service');

const services = [
    {
        name: 'Plumbing',
        icon: '🧑‍🔧',
        description: 'Plumbing and pipe repair services'
    },
    {
        name: 'Electrical',
        icon: '⚡',
        description: 'Electrical installation and repair services'
    },
    {
        name: 'Cleaning',
        icon: '🧹',
        description: 'Home cleaning services'
    },
    {
        name: 'Carpentry',
        icon: '🪚',
        description: 'Furniture and woodwork services'
    },
    {
        name: 'Painting',
        icon: '🎨',
        description: 'Home painting services'
    },
    {
        name: 'AC Repair',
        icon: '❄️',
        description: 'Air conditioner repair and maintenance'
    }
];

const seedServices = async () => {
    try {
        await connectDB();

        for (const service of services) {
            await Service.findOneAndUpdate(
                { name: service.name },
                service,
                { upsert: true, new: true, runValidators: true }
            );
        }

        console.log('Services added successfully!');
    } catch (error) {
        console.error('Seeding failed:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

seedServices();
