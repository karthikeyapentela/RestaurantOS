from contextlib import asynccontextmanager

import redis.asyncio as redis
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.db import engine
from app.demo_requests import router as demo_requests_router

redis_client = redis.from_url(settings.redis_url, decode_responses=True)


@asynccontextmanager
async def lifespan(_: FastAPI):
    yield
    await redis_client.aclose()
    await engine.dispose()


app = FastAPI(title="Restaurant Growth OS API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(demo_requests_router)


async def _check(coro) -> str:
    try:
        await coro
        return "ok"
    except Exception:
        return "down"


async def _db_ping():
    async with engine.connect() as conn:
        await conn.execute(text("SELECT 1"))


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "database": await _check(_db_ping()),
        "redis": await _check(redis_client.ping()),
    }


class KitchenHub:
    """In-process fan-out of order events to kitchen screens."""

    # shortcut: single-process only; move to Redis pub/sub when running more than one worker
    def __init__(self) -> None:
        self.clients: set[WebSocket] = set()

    async def broadcast(self, message: dict) -> None:
        for ws in list(self.clients):
            try:
                await ws.send_json(message)
            except Exception:
                self.clients.discard(ws)


hub = KitchenHub()


@app.websocket("/ws/kitchen")
async def kitchen_ws(ws: WebSocket):
    await ws.accept()
    hub.clients.add(ws)
    try:
        while True:
            await hub.broadcast(await ws.receive_json())
    except WebSocketDisconnect:
        hub.clients.discard(ws)
