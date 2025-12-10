Design Document – Full Stack Patient Document Portal
1. Tech Stack Choices
Frontend

I used HTML, CSS, and JavaScript
Reason:

Simple UI

Lightweight

No build tools needed

Perfect for quick frontend development

Backend

I used Node.js with Express.js
Reason:

Very easy to create APIs

Works well with file uploads (Multer)

Fast development

Simple and clean structure

Database

I used SQLite
Reason:

Zero setup

File-based database

Great for assignment-level apps

Works perfectly with Node.js

Scaling to 1,000+ users

For scalability, I would:

Move SQLite → PostgreSQL

Store files in AWS S3 instead of local uploads

Add authentication

Use Redis for caching

Deploy via Docker and Load Balancer

2. System Architecture
+------------+        +--------------+        +----------------+
|  Frontend  | <----> |   Backend    | <----> |   SQLite DB    |
| (HTML/JS)  |        |  (Express)   |        | documents.db   |
+------------+        +--------------+        +----------------+
      |
      +----------- Upload PDF ---------------->
      |
      <------------ Return document list ------

3. API Specification
POST /documents/upload

Uploads a PDF file.

Request:

multipart/form-data

field: file

Response:

{
  "message": "File uploaded successfully",
  "document": {
    "id": 1,
    "filename": "resume.pdf",
    "filesize": 204800,
    "created_at": "2025-12-10T13:00:00Z"
  }
}

GET /documents

Returns metadata of all uploaded PDFs.

Response:

[
  {
    "id": 1,
    "filename": "resume.pdf",
    "filesize": 204800,
    "created_at": "2025-12-10T13:00:00Z"
  }
]

GET /documents/:id

Downloads the PDF file stored in backend/uploads.

DELETE /documents/:id

Deletes file from filesystem and DB.

Response:

{ "message": "File deleted successfully" }

4. Data Flow Explanation
Upload Flow

User selects PDF and uploads it

Frontend sends form-data to backend

Backend validates PDF

Multer saves file to /uploads/

SQLite saves metadata

Frontend refreshes table

Download Flow

User clicks Download

Backend returns actual file stream

Browser downloads it

Delete Flow

User clicks Delete

Backend deletes physical file

Backend deletes DB entry

Frontend refreshes list

5. Assumptions

Only PDF files allowed

Max size 5 MB

Single-user system

No authentication needed

Application runs locally