from fastapi import FastAPI

app = FastAPI(
    title="BluePen API",
    description="Backend API for the BluePen productivity application.",
    version="1.0.0",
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