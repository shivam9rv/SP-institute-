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


def test_local_chat_contact_placeholder():
    response = client.post("/api/v1/public/chat", json={"message": "What is the contact number?"})
    assert response.status_code == 200
    body = response.json()
    assert body["error"] is None
    assert "phone number" in body["data"]["reply"]
    assert "not been published" in body["data"]["reply"]


def test_local_chat_programmes():
    response = client.post("/api/v1/public/chat", json={"message": "Which programmes are listed?"})
    assert response.status_code == 200
    reply = response.json()["data"]["reply"]
    assert "DEMO" in reply
    assert "programme" in reply.lower()
