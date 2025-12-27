const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

db.get('SELECT * FROM users WHERE email = ?', ['admin@univ.edu.tr'], (err, row) => {
    if (err) {
        console.error(err);
    } else {
        console.log('Admin User:', row);
    }
    db.close();
});
