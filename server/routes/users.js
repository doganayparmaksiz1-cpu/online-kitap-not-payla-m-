const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all users (for admin panel)
router.get('/', (req, res) => {
    const sql = 'SELECT id, email, role, university, department, is_verified FROM users ORDER BY id DESC';
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ users: rows });
    });
});

// Toggle verification status
router.put('/:id/verify', (req, res) => {
    const userId = req.params.id;
    const { is_verified } = req.body; // Expecting 0 or 1

    const sql = 'UPDATE users SET is_verified = ? WHERE id = ?';
    db.run(sql, [is_verified, userId], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Kullanıcı durumu güncellendi.' });
    });
});

// Delete user and their listings
router.delete('/:id', (req, res) => {
    const userId = req.params.id;

    // First delete user's listings
    db.run('DELETE FROM listings WHERE user_id = ?', [userId], (err) => {
        if (err) {
            console.error('Error deleting user listings:', err);
            // Continue to delete user anyway or handle error
        }

        // Then delete the user
        db.run('DELETE FROM users WHERE id = ?', [userId], function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: 'Kullanıcı ve ilanları silindi.' });
        });
    });
});

module.exports = router;
