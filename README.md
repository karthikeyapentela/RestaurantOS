# Restaurant Growth OS

Monorepo: `frontend/` (Next.js + TypeScript + Tailwind, Three.js / React Three Fiber, GSAP + ScrollTrigger, Lenis, Supabase JS) and `backend/` (FastAPI, SQLAlchemy async + asyncpg, Redis, WebSockets).

## Run locally

Needs Node 20+, Python 3.13 with [uv](https://docs.astral.sh/uv/), and Docker (for Postgres + Redis).

```bash
docker compose up -d                       # Postgres :5432, Redis :6379

cd backend
cp .env.example .env
uv sync
uv run alembic upgrade head              # creates the tables
uv run uvicorn app.main:app --reload       # http://localhost:8000/health
uv run pytest

cd ../frontend
cp .env.example .env.local
npm install
npm run dev                                # http://localhost:3000
npm test
```

## The website

The homepage is one walk through a 3D restaurant, driven by scroll. `frontend/DESIGN.md` has the design decisions.

- `src/app/page.tsx`: the sections and all the copy.
- `src/lib/stage.ts`: the scene order and the shared scroll position. Camera path: `src/components/world/World.tsx`.
- `src/components/world/`: the restaurant. It is built in code, so there are no model files to download.
- `public/entrance.jpg`: shown while the 3D loads, and instead of it on devices without WebGL, with data saver on, or with very little memory. Re-capture it if the entrance changes.

### Hosting

Netlify builds the site from `main` using `netlify.toml`. No settings or keys are needed.

**Book a demo** goes to Netlify Forms: requests appear under Forms in the Netlify project, and form detection must be switched on there. Sending the form does nothing on `localhost`. The backend also has `POST /demo-requests`, which saves to Postgres; the website doesn't use it until the backend is hosted.

Kitchen screens connect to `ws://localhost:8000/ws/kitchen`; any JSON sent there is broadcast to every connected screen.

## Things you set up yourself

- **Supabase**: create a project at supabase.com, then fill `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `frontend/.env.local` and `SUPABASE_URL` / `SUPABASE_JWT_SECRET` in `backend/.env`.
- **Blender**: desktop app (blender.org). Export models as `.glb` into `frontend/public/models/` and load them with drei's `useGLTF`.
