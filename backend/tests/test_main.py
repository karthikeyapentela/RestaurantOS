from fastapi.testclient import TestClient

from app.main import app


def test_health_and_kitchen_ws():
    with TestClient(app) as client:
        body = client.get("/health").json()
        assert body["status"] == "ok"
        with client.websocket_connect("/ws/kitchen") as a, client.websocket_connect("/ws/kitchen") as b:
            a.send_json({"order": 1})
            assert b.receive_json() == {"order": 1}
