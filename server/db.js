const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');

        // Create Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE,
            password TEXT,
            role TEXT DEFAULT 'student',
            university TEXT,
            department TEXT,
            is_verified INTEGER DEFAULT 0
        )`, (err) => {
            if (err) console.error("Error creating users table", err);
            else {
                // Attempt to add new columns if they don't exist (for existing DBs)
                const columns = ['university', 'department', 'is_verified'];
                columns.forEach(col => {
                    const colType = col === 'is_verified' ? 'INTEGER DEFAULT 0' : 'TEXT';
                    db.run(`ALTER TABLE users ADD COLUMN ${col} ${colType}`, (err) => {
                        // Ignore error if column exists
                    });
                });
            }
        });

        // Create Listings Table
        db.run(`CREATE TABLE IF NOT EXISTS listings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            type TEXT, -- 'book' or 'note'
            description TEXT,
            price REAL,
            contact_email TEXT,
            image_url TEXT,
            user_id INTEGER,
            department TEXT,
            course_name TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`, (err) => {
            if (err) console.error("Error creating listings table", err);
        });

        // Seed Admin User
        const adminEmail = 'admin@univ.edu.tr';
        const adminPassword = 'admin'; // In a real app, hash this!
        const adminRole = 'admin';

        db.get('SELECT * FROM users WHERE email = ?', [adminEmail], (err, row) => {
            if (!row) {
                db.run('INSERT INTO users (email, password, role) VALUES (?, ?, ?)', [adminEmail, adminPassword, adminRole], (err) => {
                    if (err) console.error("Error creating admin user", err);
                    else console.log("Admin user created: admin@univ.edu.tr / admin");
                });
            }
        });
    }
});

module.exports = db;
