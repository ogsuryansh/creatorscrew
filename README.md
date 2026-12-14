# CreatorsCrew

> One brief. Four formats. Verified views.

A full-stack React + Node.js website for CreatorsCrew — a multi-format content clipping and creator distribution platform.

## Project Structure

```
creatorsCrew/
├── frontend/   # React + Vite (JS)
└── backend/    # Node.js + Express API
```

## Getting Started

### Backend
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

The frontend dev server proxies `/api` requests to the backend.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/contact | Submit brand or creator form |
| GET | /api/submissions | View all submissions (dev only) |
| GET | /api/health | Health check |
