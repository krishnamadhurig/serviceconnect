require('dotenv').config()
const express = require('express');
const cors = require('cors')

const app = express()

const connectDB = require('./config/db');


const serviceRoutes = require('./routes/serviceRoutes')
const userRoutes = require('./routes/userRoutes')
const bookingRoutes = require('./routes/bookingRoutes')
const providerRoutes = require('./routes/providerRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const reviewRoutes = require('./routes/reviewRoutes');

app.use(cors())
app.use(express.json());

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next()
})

app.get('/', (req, res) => {
    res.send('Welcome to ServiceConnect Backend');
});

app.use('/api/services', serviceRoutes)
app.use('/api/users', userRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/providers', providerRoutes)
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews', reviewRoutes)
const startServer = async () => {
    try {
        console.log('Starting ServiceConnect backend...')

        if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
            throw new Error('MONGO_URI and JWT_SECRET must be configured');
        }

        await connectDB();
        const PORT = process.env.PORT || 5000;
        console.log('Configured PORT:', PORT)

        const server = app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server address:`, server.address())
            console.log(`Server running on port ${PORT}`)
        });

        server.on('error', (error) => {
            console.error(`Server listening error:`, error)
        })
    } catch (error) {
        console.log('Backend startup error:', error)
        process.exit(1);
    }
};
startServer()