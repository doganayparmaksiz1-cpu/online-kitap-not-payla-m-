const express = require('express');
const router = express.Router();
const db = require('../db');

// Register
router.post('/register', (req, res) => {
    const { email, password, university, department } = req.body;

    // Validate university email
    const validDomains = ['.edu.tr', '.edu'];
    const isValidDomain = validDomains.some(domain => email.endsWith(domain));

    if (!isValidDomain) {
        return res.status(400).json({ error: 'Sadece geçerli üniversite e-postaları (.edu.tr) kabul edilmektedir.' });
    }

    if (!email || !password || !university || !department) {
        return res.status(400).json({ error: 'Tüm alanlar gereklidir.' });
    }

    const sql = 'INSERT INTO users (email, password, role, university, department, is_verified) VALUES (?, ?, ?, ?, ?, ?)';
    // Default role 'student', manual update for 'admin'
    // For demo purposes, if email starts with 'admin', make them admin and auto-verify
    const isAdmin = email.startsWith('admin');
    const role = isAdmin ? 'admin' : 'student';
    const isVerified = isAdmin ? 1 : 0;

    db.run(sql, [email, password, role, university, department, isVerified], function (err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: 'Bu e-posta adresi zaten kayıtlı.' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Kayıt başarılı. Onay bekleniyor.', userId: this.lastID, role });
    });
});

// Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
    db.get(sql, [email, password], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (row) {
            res.json({
                message: 'Giriş başarılı.',
                user: {
                    id: row.id,
                    email: row.email,
                    role: row.role,
                    university: row.university,
                    department: row.department,
                    is_verified: row.is_verified
                }
            });
        } else {
            res.status(401).json({ error: 'Geçersiz e-posta veya şifre.' });
        }
    });
});

module.exports = router;
