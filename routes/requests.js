const express = require('express');
const pool = require('../db');
const router = express.Router();

// 1. CREATE A BLOOD REQUEST (Public Route)
router.post('/', async (req, res) => {
    const { requester_name, blood_group, city, contact_number, message } = req.body;

    // Validation
    if (!requester_name || !blood_group || !city || !contact_number) {
        return res.status(400).json({ error: 'Please fill in all required fields (Name, Blood Group, City, Contact).' });
    }

    try {
        const [result] = await pool.query(
            "INSERT INTO blood_requests (requester_name, blood_group, city, contact_number, message) VALUES (?, ?, ?, ?, ?)",
            [requester_name, blood_group, city, contact_number, message || '']
        );
        
        res.status(201).json({ 
            message: 'Blood request submitted successfully.', 
            requestId: result.insertId 
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error while creating request.' });
    }
});

// 2. GET ALL PENDING REQUESTS (Public Route)
router.get('/', async (req, res) => {
    try {
        // Fetch requests that are still pending, newest first
        const [rows] = await pool.query(
            "SELECT * FROM blood_requests WHERE status = 'pending' ORDER BY created_at DESC"
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error while fetching requests.' });
    }
});

module.exports = router;