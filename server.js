const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
// Railway assigns a dynamic port via process.env.PORT
const PORT = process.env.PORT || 3000;

// Middleware
// Updated CORS to allow connections from your live Railway URL
app.use(cors({ 
    origin: true, // Allows any origin (perfect for this deployment)
    credentials: true 
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Session Configuration (from Practical 8)
app.use(session({
    name: 'blood.sid',
    secret: process.env.SESSION_SECRET || 'fallback_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        httpOnly: true, 
        maxAge: 30 * 60 * 1000, // Session expires in 30 mins
        secure: false // Set to true if you have HTTPS, but false works fine for Railway testing
    } 
}));

// --- Mount Routes ---
const authRoutes = require('./routes/auth');
const donorRoutes = require('./routes/donors');
const requestRoutes = require('./routes/requests');

app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/requests', requestRoutes);

// Start the server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));