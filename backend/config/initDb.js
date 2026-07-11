const fs = require('fs');
const path = require('path');
const db = require('./db');

async function initDb() {
    try {
        console.log('🔄 Checking database initialization...');
        
        // Cek apakah tabel products sudah ada
        const [tables] = await db.query("SHOW TABLES LIKE 'products'");
        if (tables.length > 0) {
            console.log('✅ Database sudah diinisialisasi.');
            return;
        }

        console.log('🚀 Menginisialisasi skema database dan data awal...');
        const sqlPath = path.join(__dirname, '../database.sql');
        const sqlContent = fs.readFileSync(sqlPath, 'utf8');

        // Split query berdasarkan semicolon (;)
        const queries = sqlContent
            .split(';')
            .map(q => q.trim())
            .filter(q => q.length > 0);

        for (let query of queries) {
            // Bersihkan baris komentar
            const cleanQuery = query
                .split('\n')
                .filter(line => !line.trim().startsWith('--'))
                .join('\n')
                .trim();

            if (!cleanQuery) continue;

            // Lewati CREATE DATABASE dan USE agar menggunakan database bawaan dari Railway
            if (cleanQuery.toUpperCase().startsWith('CREATE DATABASE') || cleanQuery.toUpperCase().startsWith('USE ')) {
                console.log(`ℹ️ Melewati query: ${cleanQuery.split('\n')[0]}`);
                continue;
            }

            await db.query(cleanQuery);
        }
        console.log('🎉 Inisialisasi database berhasil!');
    } catch (error) {
        console.error('❌ Gagal menginisialisasi database:', error);
    }
}

module.exports = initDb;
