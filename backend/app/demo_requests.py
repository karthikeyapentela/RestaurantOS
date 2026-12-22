from typing import Annotated, Literal

from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.db import SessionLocal
from app.models import DemoRequest

router = APIRouter()


class DemoRequestIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: Annotated[str, Field(min_length=1, max_length=100)]
    restaurant: Annotated[str, Field(min_length=1, max_length=150)]
    restaurant_type: Literal[
        "Restaurant", "Café", "Quick-service", "Fine dining", "Cloud kitchen", "Chain or franchise"
    ]
    phone: Annotated[str, Field(pattern=r"^\+?[0-9][0-9 ()-]{6,18}$")]
    email: EmailStr
    message: Annotated[str, Field(max_length=1000)] = ""
    # Honeypot: hidden from people, so only bots fill it in
    website: Annotated[str, Field(max_length=500)] = ""


# shortcut: the honeypot is the only spam control; add a per-IP rate limit once the host's proxy headers are known
@router.post("/demo-requests", status_code=201)
async def create_demo_request(body: DemoRequestIn):
    if not body.website:
        async with SessionLocal() as session:
            session.add(DemoRequest(**body.model_dump(exclude={"website"})))
            await session.commit()
    return {"status": "received"}
