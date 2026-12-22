from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_home_envelope():
    response = client.get("/api/v1/public/home")
    assert response.status_code == 200
    body = response.json()
    assert body["error"] is None
    assert "Building Knowledge" in body["data"]["hero"]["headline"]
    labels = [button["label"] for button in body["data"]["hero"]["buttons"]]
    assert labels == ["Explore Programmes", "Apply Now", "Discover Our Institute"]
    assert any(item["is_demo"] for item in body["data"]["announcements"])
