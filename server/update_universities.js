const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'online.db'); // Assuming db is at server/online.db based on previous knowledge or standard location

const db = new sqlite3.Database('database.sqlite', (err) => {
    if (err) {
        console.error('Database opening error: ', err);
    }
});

const updates = [
    { domain: '%@marmara.edu.tr', name: 'Marmara Üniversitesi' },
    { domain: '%@itu.edu.tr', name: 'İstanbul Teknik Üniversitesi (İTÜ)' },
    { domain: '%@hacettepe.edu.tr', name: 'Hacettepe Üniversitesi' },
    { domain: '%@ege.edu.tr', name: 'Ege Üniversitesi' },
    { domain: '%@ktu.edu.tr', name: 'Karadeniz Teknik Üniversitesi (KTÜ)' },
    { domain: '%@bilgi.edu.tr', name: 'İstanbul Bilgi Üniversitesi' },
    { domain: '%@metu.edu.tr', name: 'Orta Doğu Teknik Üniversitesi (ODTÜ)' },
    { domain: '%@odtu.edu.tr', name: 'Orta Doğu Teknik Üniversitesi (ODTÜ)' },
    { domain: '%@boun.edu.tr', name: 'Boğaziçi Üniversitesi' },
    { domain: '%@yildiz.edu.tr', name: 'Yıldız Teknik Üniversitesi (YTÜ)' },
    { domain: '%@ytu.edu.tr', name: 'Yıldız Teknik Üniversitesi (YTÜ)' },
    { domain: '%@gazi.edu.tr', name: 'Gazi Üniversitesi' },
    { domain: '%@ankara.edu.tr', name: 'Ankara Üniversitesi' },
    { domain: '%@istanbul.edu.tr', name: 'İstanbul Üniversitesi' },
    { domain: '%@akdeniz.edu.tr', name: 'Akdeniz Üniversitesi' },
    { domain: '%@anadolu.edu.tr', name: 'Anadolu Üniversitesi' },
    { domain: '%@sakarya.edu.tr', name: 'Sakarya Üniversitesi' },
    { domain: '%@kocaeli.edu.tr', name: 'Kocaeli Üniversitesi' },
    { domain: '%@uludag.edu.tr', name: 'Uludağ Üniversitesi' },
    { domain: '%@erciyes.edu.tr', name: 'Erciyes Üniversitesi' },
    { domain: '%@selcuk.edu.tr', name: 'Selçuk Üniversitesi' },
    { domain: '%@firat.edu.tr', name: 'Fırat Üniversitesi' },
    { domain: '%@omu.edu.tr', name: 'Ondokuz Mayıs Üniversitesi' },
    { domain: '%@inonu.edu.tr', name: 'İnönü Üniversitesi' },
    { domain: '%@gtu.edu.tr', name: 'Gebze Teknik Üniversitesi' },
    { domain: '%@iyte.edu.tr', name: 'İzmir Yüksek Teknoloji Enstitüsü (İYTE)' },
    { domain: '%@gsu.edu.tr', name: 'Galatasaray Üniversitesi' },
    { domain: '%@msgsu.edu.tr', name: 'Mimar Sinan Güzel Sanatlar Üniversitesi' },
    { domain: '%@tau.edu.tr', name: 'Türk-Alman Üniversitesi' }
];

db.serialize(() => {
    updates.forEach(update => {
        db.run(`UPDATE users SET university = ? WHERE email LIKE ? AND (university IS NULL OR university = '')`, [update.name, update.domain], function (err) {
            if (err) {
                console.error(`Error updating ${update.name}:`, err);
            } else {
                if (this.changes > 0) {
                    console.log(`Updated ${this.changes} users for ${update.name}`);
                }
            }
        });
    });
});

db.close(() => {
    console.log('Update process completed.');
});
