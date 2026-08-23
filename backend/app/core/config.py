import os
from pathlib import Path
from pydantic_settings import BaseSettings

# Resolve backend/ directory regardless of cwd
_BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
_ENV_FILE = _BACKEND_DIR / ".env"

class Settings(BaseSettings):
    PROJECT_NAME: str = "Social Media Content Analyzer"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # Dataset path
    DATASET_PATH: str = r"C:\Users\Dell\Downloads\Compressed\archive_3\Social Media Engagement Dataset.csv"

    # Model artifacts directory
    MODEL_DIR: str = str(_BACKEND_DIR / "app" / "ml" / "models")
    ASSETS_DIR: str = str(_BACKEND_DIR / "assets")

    # Gemini API Key (loaded from backend/.env)
    GEMINI_API_KEY: str = ""

    # Upload limits
    MAX_UPLOAD_SIZE_MB: int = 15
    ALLOWED_EXTENSIONS: set = {".pdf", ".png", ".jpg", ".jpeg", ".webp", ".txt"}

    model_config = {
        "env_file": str(_ENV_FILE),
        "env_file_encoding": "utf-8",
        "extra": "ignore",
        "case_sensitive": False,
    }

settings = Settings()
