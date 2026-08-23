# ──────────────────────────────────────────────────────────────
# Stage 1: system dependencies + pip packages
# ──────────────────────────────────────────────────────────────
FROM python:3.12-slim AS base

# Avoid interactive prompts
ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Install Tesseract OCR, Poppler (PDF rasterisation), and gcc
RUN apt-get update && apt-get install -y --no-install-recommends \
    tesseract-ocr \
    tesseract-ocr-eng \
    libtesseract-dev \
    poppler-utils \
    libgl1 \
    libglib2.0-0 \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ──────────────────────────────────────────────────────────────
# Stage 2: install Python dependencies (cacheable layer)
# ──────────────────────────────────────────────────────────────
FROM base AS deps

COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# ──────────────────────────────────────────────────────────────
# Stage 3: final runtime image
# ──────────────────────────────────────────────────────────────
FROM base AS runner

WORKDIR /app

# Copy installed packages from deps stage
COPY --from=deps /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=deps /usr/local/bin /usr/local/bin

# Copy application source code
COPY . .

# Create a non-root user for security
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

# Create writable directories for model artifacts and assets
RUN mkdir -p /app/app/ml/models /app/assets \
    && chown -R appuser:appgroup /app

USER appuser

# Pre-train the model at build time using synthetic data (dataset injected at runtime via volume)
RUN python -m app.ml.train || echo "Training skipped (dataset not mounted at build time)"

EXPOSE 8000

# Health check so Docker / compose knows when the API is ready
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:8000/api/v1/health || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
