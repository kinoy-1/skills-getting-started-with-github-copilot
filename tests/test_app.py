import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src"))

from fastapi.testclient import TestClient
from app import app, activities

client = TestClient(app)


def test_get_activities():
    response = client.get("/activities")
    assert response.status_code == 200
    data = response.json()
    assert "Chess Club" in data
    assert len(data) >= 9


def test_signup_for_activity():
    email = "newstudent@mergington.edu"
    response = client.post("/activities/Chess Club/signup", params={"email": email})
    assert response.status_code == 200
    assert email in activities["Chess Club"]["participants"]


def test_duplicate_signup_is_rejected():
    email = "duplicate@mergington.edu"
    first = client.post("/activities/Art Club/signup", params={"email": email})
    assert first.status_code == 200
    second = client.post("/activities/Art Club/signup", params={"email": email})
    assert second.status_code == 400


def test_signup_unknown_activity():
    response = client.post("/activities/Unknown Club/signup", params={"email": "a@mergington.edu"})
    assert response.status_code == 404


def test_unregister_from_activity():
    email = "leave@mergington.edu"
    client.post("/activities/Science Club/signup", params={"email": email})
    response = client.delete("/activities/Science Club/unregister", params={"email": email})
    assert response.status_code == 200
    assert email not in activities["Science Club"]["participants"]
