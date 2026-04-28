const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'edu_absensi'
});

db.connect(err => {
    if(err) console.error('Gagal koneksi ke XAMPP:', err);
    else console.log('Terhubung ke MySQL XAMPP');
});

// 1. Tambah Siswa Baru
app.post('/api/students', (req, res) => {
    const { name, studentClass, nis } = req.body;
    const query = "INSERT INTO students (name, class, nis) VALUES (?, ?, ?)";
    db.query(query, [name, studentClass, nis], (err, result) => {
        if(err) {
            console.error(err);
            return res.status(500).json({ message: "Gagal! NIS mungkin sudah terdaftar." });
        }
        res.json({ message: "Siswa berhasil ditambahkan!" });
    });
});

// 2. Ambil List Siswa + Rekap Per Siswa
app.get('/api/students-summary', (req, res) => {
    const query = `
        SELECT s.*, 
        SUM(CASE WHEN a.status = 'Hadir' THEN 1 ELSE 0 END) as total_hadir,
        SUM(CASE WHEN a.status = 'Telat' THEN 1 ELSE 0 END) as total_telat,
        SUM(CASE WHEN a.status = 'Ijin' THEN 1 ELSE 0 END) as total_ijin,
        SUM(CASE WHEN a.status = 'Sakit' THEN 1 ELSE 0 END) as total_sakit,
        SUM(CASE WHEN a.status = 'Alpha' THEN 1 ELSE 0 END) as total_alpha
        FROM students s
        LEFT JOIN attendance a ON s.id = a.student_id
        GROUP BY s.id`;
    db.query(query, (err, results) => {
        if(err) return res.status(500).json(err);
        res.json(results);
    });
});

// 3. Simpan/Update Absensi (Anti-Duplikat)
app.post('/api/attendance', (req, res) => {
    const { student_id, date, status } = req.body;
    const query = `
        INSERT INTO attendance (student_id, date, status) 
        VALUES (?, ?, ?) 
        ON DUPLICATE KEY UPDATE status = VALUES(status)`;
        
    db.query(query, [student_id, date, status], (err, result) => {
        if(err) return res.status(500).json(err);
        res.json({ message: "Absensi berhasil diperbarui!" });
    });
});

// 4. Statistik untuk Dashboard (Selalu kirim 5 status)
app.get('/api/dashboard-stats', (req, res) => {
    const query = "SELECT status, COUNT(*) as count FROM attendance GROUP BY status";
    db.query(query, (err, results) => {
        if(err) return res.status(500).json(err);
        const total = results.reduce((acc, row) => acc + row.count, 0);
        const allStatuses = ['Hadir', 'Telat', 'Ijin', 'Sakit', 'Alpha'];
        const stats = allStatuses.map(s => {
            const found = results.find(r => r.status === s);
            const count = found ? found.count : 0;
            return {
                status: s,
                count: count,
                percentage: total > 0 ? ((count / total) * 100).toFixed(1) : 0
            };
        });
        res.json({ total, stats });
    });
});

// 5. Hapus Siswa
// server.js - Endpoint Hapus Siswa (Robust Version)
app.delete('/api/students/:id', (req, res) => {
    const studentId = req.params.id;

    // Langkah 1: Hapus semua absensi siswa ini dulu (agar tidak error constraint)
    const deleteAttendance = "DELETE FROM attendance WHERE student_id = ?";
    
    db.query(deleteAttendance, [studentId], (err, result) => {
        if (err) return res.status(500).json({ message: "Gagal hapus data absen" });

        // Langkah 2: Baru hapus siswanya
        const deleteStudent = "DELETE FROM students WHERE id = ?";
        db.query(deleteStudent, [studentId], (err, result) => {
            if (err) return res.status(500).json({ message: "Gagal hapus siswa" });
            res.json({ message: "Siswa dan seluruh datanya berhasil dihapus!" });
        });
    });
});

// Ambil data absen berdasarkan tanggal spesifik
app.get('/api/attendance/history', (req, res) => {
    const { date } = req.query;
    const query = `
        SELECT s.name, s.class, a.status 
        FROM students s 
        LEFT JOIN attendance a ON s.id = a.student_id AND a.date = ?
    `;
    db.query(query, [date], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.listen(5000, () => console.log('Server running on port 5000'));