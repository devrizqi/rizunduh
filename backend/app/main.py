import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth import router as auth_router
from app.database import init_db
from app.downloader import periodic_temp_cleanup, router as downloader_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    cleanup_task = asyncio.create_task(periodic_temp_cleanup())
    try:
        yield
    finally:
        cleanup_task.cancel()


app = FastAPI(
    title="RizDownloader API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(downloader_router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "rizdownloader-backend"}
