import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.api.v1.endpoints import router as api_v1_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Multimodal MLOps & RAG Studio for Social Media Content Analysis"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Support multiple prefix patterns for Vercel, Docker, and local development
app.include_router(api_v1_router, prefix="/api/v1")
app.include_router(api_v1_router, prefix="/api/backend/api/v1")
app.include_router(api_v1_router, prefix="/api/backend/v1")
app.include_router(api_v1_router, prefix="/v1")

@app.get("/")
@app.get("/api")
@app.get("/api/backend")
async def root():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs_url": "/docs"
    }

@app.get("/health")
@app.get("/api/health")
@app.get("/api/v1/health")
@app.get("/api/backend/health")
@app.get("/api/backend/api/health")
@app.get("/api/backend/api/v1/health")
async def health_check():
    champ_exists = os.path.exists(os.path.join(settings.MODEL_DIR, "champion.joblib"))
    fall_exists = os.path.exists(os.path.join(settings.MODEL_DIR, "fallback.joblib"))
    return {
        "status": "healthy",
        "champion_model_loaded": champ_exists,
        "fallback_model_loaded": fall_exists,
        "gemini_api_configured": bool(settings.GEMINI_API_KEY)
    }
