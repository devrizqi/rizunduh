import os
from pathlib import Path

JWT_SECRET = os.getenv("JWT_SECRET", "dev_jwt_secret_change_me_in_prod")
ADMIN_SECRET = os.getenv("ADMIN_SECRET", "dev_admin_secret_change_me_in_prod")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = 24 * 7

DB_PATH = os.getenv("DB_PATH", "/data/rizdownloader.db")
COOKIES_FILE = os.getenv("COOKIES_FILE", "/data/cookies.txt")
TEMP_DIR = Path(os.getenv("TEMP_DIR", "/tmp/rizdownloader"))
CLEANUP_MAX_AGE_SECONDS = 15 * 60  # 15 minutes
CLEANUP_INTERVAL_SECONDS = 5 * 60  # 5 minutes
