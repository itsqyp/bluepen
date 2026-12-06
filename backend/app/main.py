
from fastapi import FastAPI

from app.api.routes import auth, profile, tasks, recurrence, folders, files, assistant
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(
    title="BluePen API",
    description="Backend API for the BluePen productivity application.",
    version="1.0.0",
)

# CORS configuration
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# Add the configured frontend URL.
frontend_origin = settings.FRONTEND_BASE_URL.rstrip("/")

if frontend_origin not in origins:
    origins.append(frontend_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Configure local profile picture storage only when using local storage.
if settings.STORAGE_PROVIDER.lower() == "local":
    settings.PROFILE_PICTURE_STORAGE_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    app.mount(
        "/media/profile-pictures",
        StaticFiles(directory=settings.PROFILE_PICTURE_STORAGE_DIR),
        name="profile-pictures",
    )

# API routers
app.include_router(
    auth.router,
    prefix="/api/v1/auth",
    tags=["Authentication"],
)

app.include_router(
    profile.router,
    prefix="/api/v1/profile",
    tags=["Profile"],
)

app.include_router(
    tasks.router,
    prefix="/api/v1/tasks",
    tags=["Tasks"],
)

app.include_router(
    recurrence.router,
    prefix="/api/v1",
    tags=["Task Recurrence"],
)

app.include_router(
    folders.router,
    prefix="/api/v1/folders",
    tags=["Folders"],
)

app.include_router(
    files.router,
    prefix="/api/v1/files",
    tags=["Files"],
)

app.include_router(
    assistant.router,
    prefix="/api/v1/assistant",
    tags=["Assistant"],
)

@app.get("/", tags=["Health"])
async def root():
    return {
        "message": "Welcome to BluePen API",
        "status": "running",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
    }
