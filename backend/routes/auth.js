const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST register
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email dan password wajib diisi' });
        }

        // Cek apakah email sudah ada
        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'Email sudah terdaftar' });
        }

        await db.query('INSERT INTO users (email, password, role) VALUES (?, ?, ?)', [email, password, 'customer']);
        res.status(201).json({ success: true, message: 'Registrasi berhasil' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email dan password wajib diisi' });
        }

        const [user] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (user.length === 0) {
            return res.status(401).json({ success: false, message: 'Email tidak ditemukan' });
        }

        if (user[0].password !== password) {
            return res.status(401).json({ success: false, message: 'Password salah' });
        }

        res.json({
            success: true,
            message: 'Login berhasil',
            data: { id: user[0].id, email: user[0].email, role: user[0].role }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET all users (admin)
router.get('/users', async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, email, role, created_at FROM users');
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
