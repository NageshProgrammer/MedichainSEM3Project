Admin Panel scaffold (Frontend + Backend)
----------------------------------------
Frontend: /client (React + vite)
Backend: /server (Node + Express + MongoDB stub)

To run frontend:
1. cd client
2. npm install
3. npm run dev

To run backend:
1. cd server
2. npm install
3. set environment variable MONGO_URI and run `node server.js`

This scaffold provides admin routes:
- /admin/hospital
- /admin/insurance
- /admin/main
It calls backend APIs at /api/hospital and /api/insurance.Additional features added:
- JWT Authentication (register/login) at /api/auth (register for initial admin creation).
- Protected routes for create/update/delete operations using JWT middleware.
- Client login page and protected routes (token in localStorage).
- Search, pagination, CSV export implemented for hospital and insurance pages.
- Inline CSS used throughout (no Tailwind/global CSS).

Important env vars:
- MONGO_URI (e.g. mongodb://localhost:27017/admin_panel)
- JWT_SECRET (optional; default 'devsecret')

Commands to run:
Frontend:
  cd client
  npm install
  npm run dev

Backend:
  cd server
  npm install
  node server.js

To create an initial admin user (example using curl):
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"password"}'