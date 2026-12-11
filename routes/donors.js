const express = require('express');
const pool = require('../db');
const { requireLogin } = require('../middleware/auth');
const router = express.Router();

// 1. SEARCH DONORS (Public Route - Uses Practical 9 Concepts)
// Example: /api/donors/search?blood_group=A%2B&city=Mumbai
router.get('/search', async (req, res) => {
    const { blood_group, city } = req.query;
    
    // Start with a base query that only shows available donors
    let query = "SELECT id, full_name, blood_group, city, contact_number, last_donation_date FROM donors WHERE is_available = TRUE";
    const params = [];

    // Dynamically add filters based on what the user searched for
    if (blood_group) {
        query += " AND blood_group = ?";
        params.push(blood_group);
    }
    if (city) {
        query += " AND city LIKE ?";
        params.push(`%${city}%`); // Using LIKE allows partial matches
    }
    
    // Order by the most recent donors
    query += " ORDER BY last_donation_date DESC";

    try {
        // The ? placeholders prevent SQL injection
        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error while searching for donors.' });
    }
});

// 2. GET DONOR PROFILE (Protected Route - Requires Login)
// Uses the requireLogin middleware
router.get('/profile', requireLogin, async (req, res) => {
    try {
        // Get the user_id from the session
        const userId = req.session.user.id;
        
        const [rows] = await pool.query(
            "SELECT full_name, blood_group, city, contact_number, last_donation_date, is_available FROM donors WHERE user_id = ?", 
            [userId]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Donor profile not found.' });
        }
        
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error while fetching profile.' });
    }
});

module.exports = router;