# CyberShield AI

A full-stack cybersecurity incident and user management prototype with a FastAPI backend and a React + TypeScript + Vite frontend.

## Architecture

- **`services/web/`**: React, TypeScript, and Vite frontend (`dist/` build output).
- **`services/api/`**: FastAPI backend (`main.py`) with CORS middleware and Drizzle ORM schema (`drizzle/schema.ts`).
- **`api/index.py`**: Vercel serverless entrypoint wrapping the FastAPI app.
- **`render.yaml`**: Multi-service Render blueprint (`cybershield-api` Python web service + `cybershield-web` static site).
- **`vercel.json`**: Single-project Vercel config serving `services/web/dist` and routing `/api/*` to `api/index.py`.

## API Endpoints

Currently implemented in `services/api/main.py`:

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health / root check (`{"message": "CyberShield API"}`) |
| `GET` | `/users` | Returns user list (currently sample data) |
| `GET` | `/incidents` | Returns incident list (currently sample data) |

> **Note:** `services/api/main.py` currently serves sample in-memory responses. Wiring the endpoints to the PostgreSQL/Drizzle schema in `services/api/drizzle/` and adding authentication are recommended next steps before production use.

## Local Development

### Frontend
```bash
cd services/web
npm install
npm run dev
```

### Backend
```bash
cd services/api
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Production Build

```bash
cd services/web
npm run build
```

## Environment Variables

| Variable | Where | Description |
|----------|-------|-------------|
| `VITE_API_BASE_URL` | Frontend | Base URL of the deployed FastAPI backend (configured automatically in `render.yaml` on Render). |
| `PORT` | Backend (Render) | Port bound by `uvicorn`. |

## Deployment

- **Render**: Deploy directly via `render.yaml` (creates both `cybershield-api` and `cybershield-web`).
- **Vercel**: Import the repo with root directory `.`. `vercel.json` builds `services/web/dist` and rewrites `/api/*` to `api/index.py`.
