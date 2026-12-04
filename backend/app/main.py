
from fastapi import FastAPI

from app.api.routes import auth, profile


app = FastAPI(
    title="BluePen API",
    description="Backend API for the BluePen productivity application.",
    version="1.0.0",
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
