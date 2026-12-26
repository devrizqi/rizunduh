from fastapi.testclient import TestClient

from app.config import ADMIN_SECRET
from app.database import init_db
from app.main import app


def test_health_check():
    with TestClient(app) as client:
        res = client.get("/api/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"


def test_auth_and_pro_redeem_flow(tmp_path, monkeypatch):
    test_db = tmp_path / "test.db"
    monkeypatch.setattr("app.config.DB_PATH", str(test_db))
    monkeypatch.setattr("app.database.DB_PATH", str(test_db))
    init_db()

    with TestClient(app) as client:
        # 1. Register user
        reg = client.post(
            "/api/auth/register",
            json={"email": "rizqi@example.com", "name": "Rizqi", "password": "password123"},
        )
        assert reg.status_code == 200
        token = reg.json()["access_token"]
        assert reg.json()["user"]["tier"] == "free"
        assert reg.json()["user"]["is_pro"] is False

        # 2. Free user blocked from 1080p download
        dl_blocked = client.get(
            "/api/download",
            params={"url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ", "quality": "1080p", "token": token},
        )
        assert dl_blocked.status_code == 403

        # 3. Admin generates license key
        gen = client.post(
            "/api/admin/keys",
            json={"count": 1, "duration_days": 30},
            headers={"X-Admin-Secret": ADMIN_SECRET},
        )
        assert gen.status_code == 200
        code = gen.json()["codes"][0]

        # 4. User redeems license key
        redeem = client.post(
            "/api/subscription/redeem",
            json={"code": code},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert redeem.status_code == 200
        assert redeem.json()["user"]["tier"] == "pro"
        assert redeem.json()["user"]["is_pro"] is True

        # 5. Re-using same key fails
        redeem_again = client.post(
            "/api/subscription/redeem",
            json={"code": code},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert redeem_again.status_code == 400


def test_unsupported_platform_rejected():
    with TestClient(app) as client:
        res = client.post("/api/info", json={"url": "https://example.com/video.mp4"})
        assert res.status_code == 400
