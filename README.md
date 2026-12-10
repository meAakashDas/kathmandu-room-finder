# Kathmandu Room Finder

A student project for discovering rooms and flats across Kathmandu Valley, built with React, Vite, Express, and PostgreSQL.



## Backend Setup (Local PostgreSQL)

Requirements: Node.js and PostgreSQL running locally (default port `5432`).

1. Go to the `backend` folder and create `backend/.env` from `backend/.env.example`:

   ```sh
   cd backend
   cp .env.example .env
   ```



## Frontend Setup (React + Vite)

Keep the backend running in one terminal, then open a second terminal:

1. Go to the `frontend` folder and optionally create `frontend/.env` from `frontend/.env.example` if your API runs on a custom URL:

   ```sh
   cd frontend
   cp .env.example .env
   ```



3. Open the local URL printed by Vite (typically `http://localhost:5173`).
