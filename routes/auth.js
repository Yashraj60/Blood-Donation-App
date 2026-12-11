const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db');
const router = express.Router();

// 1. REGISTER ROUTE
router.post('/register', async (req, res) => {
    const { username, password, full_name, blood_group, city, contact_number } = req.body;

    // Basic validation
    if (!username || !password || !full_name || !blood_group || !city || !contact_number) {
        return res.status(400).json({ error: 'All fields are required.' });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    try {
        // Hash the password securely
        const hash = await bcrypt.hash(password, 10);
        
        // Insert into 'users' table
        const [userResult] = await pool.query(
            "INSERT INTO users (username, password_hash) VALUES (?, ?)",
            [username, hash]
        );
        const userId = userResult.insertId;

        // Insert into 'donors' table
        await pool.query(
            "INSERT INTO donors (user_id, full_name, blood_group, city, contact_number) VALUES (?, ?, ?, ?, ?)",
            [userId, full_name, blood_group, city, contact_number]
        );

        res.status(201).json({ message: 'Registration successful. Please login.' });
    } catch (err) {
        // Handle duplicate username error
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Username is already taken.' });
        }
        console.error(err);
        res.status(500).json({ error: 'Database error during registration.' });
    }
});

// 2. LOGIN ROUTE
router.post('/login', async (req, res) => {
    const { username, password, remember } = req.body;

    try {
        // Find user by username
        const [rows] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);

        // Check if user exists and password is correct
        if (rows.length === 0 || !(await bcrypt.compare(password, rows[0].password_hash))) {
            return res.status(401).json({ error: 'Invalid username or password.' });
        }

        const user = rows[0];

        // Regenerate session to prevent session fixation (Practical 8)
        req.session.regenerate(err => {
            if (err) return res.status(500).json({ error: 'Session error during login.' });
            
            // Store user data in session
            req.session.user = { id: user.id, username: user.username, role: user.role };
            
            // Handle "Remember me" cookie
            if (remember) {
                res.cookie('remember_user', user.username, { 
                    maxAge: 7 * 24 * 3600 * 1000, // 7 days
                    httpOnly: true 
                });
            } else {
                res.clearCookie('remember_user');
            }
            
            res.json({ message: 'Login successful', user: req.session.user });
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error during login.' });
    }
});

// 3. LOGOUT ROUTE
router.post('/logout', (req, res) => {
    // Destroy the session on the server
    req.session.destroy(() => {
        // Clear the session cookie from the browser
        res.clearCookie('blood.sid');
        res.json({ message: 'Logged out successfully.' });
    });
});

module.exports = router;