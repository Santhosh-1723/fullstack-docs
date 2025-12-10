// Load environment variables (optional)
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable JSON + CORS
app.use(cors());
app.use(express.json());

// Serve frontend (HTML/CSS/JS)
app.use('/', express.static(path.join(__dirname, '..', 'frontend')));

// Ensure uploads folder exists
const uploadPath = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath);
}

// Configure Multer for PDF uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadPath),
    filename: (req, file, cb) => {
        const newName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
        cb(null, newName);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed"));
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// Setup SQLite
const db = new sqlite3.Database(path.join(__dirname, "documents.db"));
db.run(`
    CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT,
        filepath TEXT,
        filesize INTEGER,
        created_at TEXT
    )
`);

// ---------------------- ROUTES ---------------------- //

// Upload PDF
app.post("/documents/upload", upload.single("file"), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const { filename, path: filepath, size } = req.file;
    const created_at = new Date().toISOString();

    db.run(
        `INSERT INTO documents (filename, filepath, filesize, created_at) VALUES (?, ?, ?, ?)`,
        [filename, filepath, size, created_at],
        function (err) {
            if (err) return res.status(500).json({ error: "Database error" });
            res.json({
                message: "File uploaded successfully",
                document: { id: this.lastID, filename, filesize: size, created_at }
            });
        }
    );
});

// Get all documents
app.get("/documents", (req, res) => {
    db.all(`SELECT * FROM documents ORDER BY id DESC`, (err, rows) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json(rows);
    });
});

// Download file
app.get("/documents/:id", (req, res) => {
    const id = req.params.id;

    db.get(`SELECT * FROM documents WHERE id = ?`, [id], (err, row) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (!row) return res.status(404).json({ error: "File not found" });

        res.download(row.filepath, row.filename);
    });
});

// Delete file
app.delete("/documents/:id", (req, res) => {
    const id = req.params.id;

    db.get(`SELECT * FROM documents WHERE id = ?`, [id], (err, row) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (!row) return res.status(404).json({ error: "File not found" });

        fs.unlink(row.filepath, () => {
            db.run(`DELETE FROM documents WHERE id = ?`, [id], () => {
                res.json({ message: "File deleted successfully" });
            });
        });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
