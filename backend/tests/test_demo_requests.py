import pytest
from fastapi.testclient import TestClient

from app import demo_requests
from app.main import app

VALID = {
    "name": " Asha ",
    "restaurant": "Lamplight",
    "restaurant_type": "Café",
    "phone": "+91 98765 43210",
    "email": "asha@example.com",
}


@pytest.fixture
def saved(monkeypatch):
    rows = []

    class FakeSession:
        async def __aenter__(self):
            return self

        async def __aexit__(self, *_):
            pass

        def add(self, row):
            self.row = row

        async def commit(self):
            rows.append(self.row)

    monkeypatch.setattr(demo_requests, "SessionLocal", FakeSession)
    return rows


def test_saves_a_valid_request(saved):
    assert TestClient(app).post("/demo-requests", json=VALID).status_code == 201
    assert [(r.name, r.email) for r in saved] == [("Asha", "asha@example.com")]


@pytest.mark.parametrize(
    "bad", [{"name": "  "}, {"email": "asha"}, {"phone": "call me"}, {"restaurant_type": "Bank"}, {"message": "x" * 1001}]
)
def test_rejects_bad_input(saved, bad):
    assert TestClient(app).post("/demo-requests", json=VALID | bad).status_code == 422
    assert saved == []


def test_drops_bots_silently(saved):
    assert TestClient(app).post("/demo-requests", json=VALID | {"website": "http://spam"}).status_code == 201
    assert saved == []
