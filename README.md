# Restaurant Growth OS

Monorepo: `frontend/` (Next.js + TypeScript + Tailwind, Three.js / React Three Fiber, GSAP + ScrollTrigger, Lenis, Supabase JS) and `backend/` (FastAPI, SQLAlchemy async + asyncpg, Redis, WebSockets).

## Run locally

Needs Node 20+, Python 3.13 with [uv](https://docs.astral.sh/uv/), and Docker (for Postgres + Redis).

```bash
docker compose up -d                       # Postgres :5432, Redis :6379

cd backend
cp .env.example .env
uv sync
uv run uvicorn app.main:app --reload       # http://localhost:8000/health
uv run pytest

cd ../frontend
cp .env.example .env.local
npm install
npm run dev                                # http://localhost:3000
```

The homepage shows `api ok · db ok · redis ok` when the backend is reachable.
Kitchen screens connect to `ws://localhost:8000/ws/kitchen`; any JSON sent there is broadcast to every connected screen.

## Things you set up yourself

- **Supabase**: create a project at supabase.com, then fill `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `frontend/.env.local` and `SUPABASE_URL` / `SUPABASE_JWT_SECRET` in `backend/.env`.
- **Blender**: desktop app (blender.org). Export models as `.glb` into `frontend/public/models/` and load them with drei's `useGLTF`.
