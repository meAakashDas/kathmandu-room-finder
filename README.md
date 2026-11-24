# Kathmandu Room Finder

A student project for discovering rooms and flats across Kathmandu Valley, built with React, Vite, Express, and PostgreSQL.

## Project Structure

```text
Room Finder/
├── DESIGN_RULE.md
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── data/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── utils/
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/
        ├── components/
        ├── constants/
        ├── context/
        ├── hooks/
        ├── pages/
        ├── routes/
        └── utils/
```

## Backend Setup (Local PostgreSQL)

Requirements: Node.js and PostgreSQL running locally (default port `5432`).

1. Go to the `backend` folder and create `backend/.env` from `backend/.env.example`:

   ```sh
   cd backend
   cp .env.example .env
   ```

2. Edit `backend/.env` with your local PostgreSQL credentials and a private random secret:

   - `PORT`: API port (default `8000`)
   - `NODE_ENV`: `development` locally, `production` when deployed
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`: PostgreSQL connection settings
   - `JWT_SECRET`: long random string used to sign auth tokens
   - `JWT_EXPIRE`: token lifetime (default `1d`)
   - `CLIENT_URL`: frontend origin allowed by CORS (default `http://localhost:5173`)
   - `COOKIE_SAME_SITE`: `lax` for local development; set `none` (with `NODE_ENV=production` over HTTPS) when frontend and backend are hosted on different domains

3. Install dependencies and start the API:

   ```sh
   npm install
   npm start
   ```

   On startup, the backend creates the `room_finder_db` database (if missing), creates the `users`, `rooms`, `saved_rooms`, and `inquiries` tables and indexes, and seeds 6 clearly labeled fictional demo Kathmandu listings (`is_sample: true`) if the `rooms` table is empty.

4. Check the health endpoint:

   ```text
   GET http://localhost:8000/api/health
   ```

## Frontend Setup (React + Vite)

Keep the backend running in one terminal, then open a second terminal:

1. Go to the `frontend` folder and optionally create `frontend/.env` from `frontend/.env.example` if your API runs on a custom URL:

   ```sh
   cd frontend
   cp .env.example .env
   ```

   - `VITE_API_URL`: backend API base URL (default `http://localhost:8000/api`)

2. Install dependencies and start the Vite development server:

   ```sh
   npm install
   npm run dev
   ```

3. Open the local URL printed by Vite (typically `http://localhost:5173`).
