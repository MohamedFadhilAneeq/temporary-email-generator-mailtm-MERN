# TempPersona

TempPersona is a web application for creating and managing temporary online personas using disposable email accounts.

It allows users to generate multiple personas, each with its own temporary email address powered by the Mail.tm service.

---

## Tech Stack

- **Frontend:** React, Vite
- **Backend:** Node.js, Express
- **Storage:** Redis
- **External API:** Mail.tm

---

## Project Structure

mailtm-demo-redis/
├── backend/
│ ├── index.js
│ ├── package.json
│ └── ...
├── frontend/
│ ├── src/
│ ├── package.json
│ └── ...
├── .gitignore
└── README.md

yaml
Copy code

---

## Local Setup

### Prerequisites
- Node.js (18 LTS recommended)
- Docker (for Redis)

---

### Start Redis

```bash
docker run -d --name temppersona-redis -p 6379:6379 redis:7
Run Backend
bash
Copy code
cd backend
npm install
node index.js
Run Frontend
bash
Copy code
cd frontend
npm install
npm run dev
The frontend will be available at the URL shown in the terminal (usually http://localhost:5173).

Notes
Redis must be running before starting the backend.

Mail.tm accounts and tokens are generated dynamically.

Persona creation currently works independently of user accounts.
Persona–account synchronization is a known limitation and will be addressed later.

Status
This project is under active development.

yaml
Copy code

---






