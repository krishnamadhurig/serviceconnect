# ServiceConnect – Home Services Booking App

## About the Project

ServiceConnect is a full-stack mobile application that connects customers with service providers. Customers can browse services, book appointments, track booking status, and review completed services. Service providers can manage bookings, update their availability, and handle cancellation requests.

The application is developed using React Native, Expo, Node.js, Express.js, and MongoDB.

## Features

### Customer Features

- Customer registration and login.
- Browse available home services.
- Book services by selecting date and time.
- View booking history and booking status.
- Cancel bookings based on cancellation rules.
- Request cancellation for bookings close to the appointment time.
- Receive booking notifications.
- Submit reviews and ratings after service completion.
- Manage customer profile.

### Service Provider Features

- Provider registration and login.
- Provider dashboard.
- Manage availability.
- View and manage booking requests.
- Accept or reject bookings.
- Mark bookings as completed.
- Approve or reject cancellation requests.
- Receive booking notifications.
- View customer reviews and ratings.
- Manage provider profile.

### Security Features

- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization for customers and providers.
- Secure token storage using Expo SecureStore.
- Protected backend API routes.

## Technology Stack

### Frontend

- React Native
- Expo
- Expo Router
- JavaScript
- Axios
- Expo SecureStore
- React Native DateTimePicker
- Ionicons

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- CORS

## Project Structure

```text
ServiceConnect/
│
├── app/
│   ├── (provider-tabs)/
│   │   ├── bookings.js
│   │   ├── index.js
│   │   ├── notifications.js
│   │   ├── profile.js
│   │   └── _layout.js
│   │
│   ├── (tabs)/
│   │   ├── bookings.js
│   │   ├── home.js
│   │   ├── notifications.js
│   │   ├── profile.js
│   │   └── _layout.js
│   │
│   ├── booking-form.js
│   ├── edit-profile.js
│   ├── index.js
│   ├── login.js
│   ├── provider-dashboard.js
│   ├── provider-register.js
│   ├── register.js
│   ├── service-details.js
│   └── _layout.js
│
├── assets/
│   ├── android-icon-background.png
│   ├── android-icon-foreground.png
│   ├── android-icon-monochrome.png
│   ├── favicon.png
│   ├── icon.png
│   └── splash-icon.png
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── bookingController.js
│   │   ├── notificationController.js
│   │   ├── providerController.js
│   │   ├── reviewController.js
│   │   ├── serviceController.js
│   │   └── userController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── roleMiddleware.js
│   │
│   ├── models/
│   │   ├── Booking.js
│   │   ├── Notification.js
│   │   ├── Review.js
│   │   ├── Service.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── bookingRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── providerRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── serviceRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── utils/
│   │   └── createNotification.js
│   │
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── seedServices.js
│   └── server.js
│
├── src/
│   ├── components/
│   │   ├── CustomButton.js
│   │   ├── CustomInput.js
│   │   └── ServiceCategoryCard.js
│   │
│   ├── constants/
│   │   └── colors.js
│   │
│   ├── context/
│   ├── hooks/
│   └── services/
│       └── api.js
│
├── .gitignore
├── AGENTS.md
├── app.json
├── LICENSE
├── package.json
├── package-lock.json
└── README.md
```

## Folder Description

| Folder/File | Purpose |
|---|---|
| `app/` | Contains mobile app screens and Expo Router navigation. |
| `app/(tabs)/` | Contains customer tab screens such as Home, Bookings, Notifications, and Profile. |
| `app/(provider-tabs)/` | Contains provider tab screens such as Dashboard, Bookings, Notifications, and Profile. |
| `assets/` | Contains app icons and splash screen images. |
| `backend/config/` | Contains MongoDB database connection configuration. |
| `backend/controllers/` | Contains business logic for users, services, bookings, providers, reviews, and notifications. |
| `backend/middleware/` | Contains authentication and role-based authorization middleware. |
| `backend/models/` | Contains Mongoose schemas and models. |
| `backend/routes/` | Defines backend API endpoints. |
| `backend/utils/` | Contains reusable utility functions, including notification creation. |
| `backend/seedServices.js` | Used to insert initial service data into the database. |
| `src/components/` | Contains reusable React Native UI components. |
| `src/constants/` | Contains shared application constants such as colors. |
| `src/services/api.js` | Contains Axios API configuration used to communicate with the backend. |
| `backend/server.js` | Initializes the Express server, connects to MongoDB, and registers API routes. |

## Application Architecture

The frontend communicates with the backend using Axios HTTP requests.

The backend follows a route-controller-model structure.

**Request flow:**

React Native Frontend → Axios → Express Routes → Middleware → Controllers → Mongoose → MongoDB.

The backend processes the request and sends a JSON response to the frontend.

## Authentication Flow

1. User registers or logs in.
2. Backend validates the user credentials.
3. Password is verified using bcrypt.
4. Backend generates a JWT token after successful login.
5. Frontend stores the token using Expo SecureStore.
6. Axios request interceptor attaches the token to the Authorization header.
7. Backend authentication middleware verifies the token.
8. Role-based authorization checks the user's permissions.

## Booking and Cancellation Flow

1. Customer selects a service and submits a booking.
2. Backend validates the request and saves the booking.
3. Service providers receive booking notifications.
4. Provider accepts or rejects the booking.
5. Customer can view the updated booking status.
6. Customers can request cancellation depending on the appointment time.
7. Providers can approve or reject cancellation requests.
8. Providers mark completed bookings as completed.
9. Customers can submit reviews for completed bookings.

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Expo Go mobile application
- Code editor such as Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/krishnamadhurig/serviceconnect
cd ServiceConnect
```

### 2. Install Frontend Dependencies

Run this command from the project root:

```bash
npm install
```

### 3. Install Backend Dependencies

Navigate to the backend folder:

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add the following configuration:

```env
PORT=5000
MONGO_URI=mongodb_connection_string
JWT_SECRET=add_jwt_secret
```

Replace the placeholder values with your actual MongoDB connection string and a secure JWT secret.

**Important:** Never upload your real `.env` file or database credentials to GitHub.

### 5. Start the Backend

From the backend folder, run:

```bash
npm run dev
```

The backend server runs on port 5000.

### 6. Configure the Frontend API URL

Update the API base URL in:

`src/services/api.js`

Use your computer's local network IP address when testing on a physical mobile device.

Example:

```javascript
http://YOUR_LOCAL_IP:5000/api
```

Ensure your mobile device and computer are connected to the same Wi-Fi network.

### 7. Start the Mobile Application

Open another terminal in the project root and run:

```bash
npx expo start
```

Scan the QR code using Expo Go to run the application on your mobile device.

## Database

MongoDB is used to store application data.

Mongoose is used as the Object Data Modeling (ODM) library to define schemas and interact with MongoDB collections.

Main collections include:

- Users
- Services
- Bookings
- Notifications
- Reviews

## Payment Method

ServiceConnect follows a cash-after-service payment approach. Customers pay service providers after the service is completed. Online payment integration is not included.

## Future Enhancements

- Additional service categories.
- Improved booking and provider management.
- More comprehensive automated testing.
- Additional reporting and analytics.

## Author

**Krishna Madhuri**

Full-Stack Development Project

---

*ServiceConnect – Connecting Customers with Trusted Home Service Providers.*