const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');

// Multer setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname)) // Append extension
    }
});
const upload = multer({ storage: storage });

// Get all listings
router.get('/', (req, res) => {
    const { type, search } = req.query;
    let sql = 'SELECT * FROM listings';
    let params = [];
    let conditions = [];

    if (type && type !== 'all') {
        conditions.push('type = ?');
        params.push(type);
    }
    if (search) {
        conditions.push('(title LIKE ? OR course_name LIKE ? OR department LIKE ?)');
        params.push(`%${search}%`);
        params.push(`%${search}%`);
        params.push(`%${search}%`);
    }

    if (conditions.length > 0) {
        sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY created_at DESC';

    db.all(sql, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ listings: rows });
    });
});

// Create listing
router.post('/', upload.single('image'), (req, res) => {
    const { title, type, description, price, contact_email, user_id, department, course_name } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    if (!user_id) {
        return res.status(401).json({ error: 'Giriş yapmanız gerekiyor.' });
    }

    // Check verification status
    db.get('SELECT is_verified FROM users WHERE id = ?', [user_id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });

        if (row.is_verified !== 1) {
            return res.status(403).json({ error: 'İlan paylaşmak için hesabınızın yönetici tarafından onaylanması gerekmektedir.' });
        }

        const sql = `INSERT INTO listings (title, type, description, price, contact_email, image_url, user_id, department, course_name)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        db.run(sql, [title, type, description, price, contact_email, image_url, user_id, department, course_name], function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: 'İlan oluşturuldu.', id: this.lastID });
        });
    });
});

// Update listing (Price, etc.)
router.put('/:id', (req, res) => {
    const { userId, price } = req.body;
    const id = req.params.id;

    db.get('SELECT user_id FROM listings WHERE id = ?', [id], (err, listing) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!listing) return res.status(404).json({ error: 'İlan bulunamadı' });

        if (listing.user_id == userId) {
            db.run('UPDATE listings SET price = ? WHERE id = ?', [price, id], function (err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'İlan güncellendi.' });
            });
        } else {
            res.status(403).json({ error: 'Yetkisiz işlem.' });
        }
    });
});

// Delete listing (Admin only or owner - implementing Admin check loosely here or trusting frontend for now, 
// ideally verify user role from DB based on request user_id)
router.delete('/:id', (req, res) => {
    const { userId } = req.body; // Expecting userId to verify permission roughly
    const id = req.params.id;

    // First check if user is admin or owner
    db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });

        // Also get listing to check owner
        db.get('SELECT user_id FROM listings WHERE id = ?', [id], (err, listing) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!listing) return res.status(404).json({ error: 'İlan bulunamadı' });

            if (user && (user.role === 'admin' || listing.user_id == userId)) {
                db.run('DELETE FROM listings WHERE id = ?', [id], function (err) {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ message: 'İlan silindi.' });
                });
            } else {
                res.status(403).json({ error: 'Yetkisiz işlem.' });
            }
        });
    });
});

module.exports = router;
