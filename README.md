Patient Document Portal

A full-stack application that allows users to upload, list, download, and delete PDF documents.
Built using Node.js, Express, SQLite, and a simple HTML/CSS/JS frontend.

🚀 Tech Stack
Frontend

HTML

CSS

JavaScript

Backend

Node.js

Express.js

Multer (file upload)

SQLite (database)

📦 Project Structure
FULLSTACK-DOCS/
│
├── backend/
│   ├── server.js
│   ├── uploads/
│   ├── documents.db
│   └── package.json
│
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── script.js
│
├── design.md
└── README.md

🛠️ How to Run the Project
1. Install Backend Dependencies
cd backend
npm install

2. Run the Server (IMPORTANT: use port 3000)
PORT=3000 node server.js


Expected output:

Server running at http://localhost:3000

3. Open the Application

Visit:

http://localhost:3000/

📌 API Endpoints
Upload PDF
POST /documents/upload

List All Documents
GET /documents

Download File
GET /documents/:id

Delete File
DELETE /documents/:id

✔️ Features Implemented

Upload PDF (max 5MB)

List uploaded files

Download files

Delete files

SQLite metadata storage

Clean, modern UI

Secure backend validation

 Design Document

For system architecture and technical explanation → see design.md

