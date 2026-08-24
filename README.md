# Social Media Content Analyzer

A production-grade multimodal content optimization system built for professional evaluation of social media post performance. The platform combines a causal time-series LightGBM predictive engine, Hybrid Dense and Sparse BM25 Retrieval-Augmented Generation, and Gemini 2.5 Flash structured prescriptive synthesis into a single, observable analysis pipeline.

---

## Approach

The system accepts social media content from multiple input modes — text drafts, PDF documents (digital or scanned), and screenshot images pasted directly from the clipboard. Each payload passes through a four-stage processing pipeline:

**Stage 1 — Document Ingestion**: Multi-file payloads are routed through a multi-tier extractor. Digital PDFs are parsed with `pdfplumber`. Scanned or rasterized documents fall back to `pytesseract` OCR with `pdf2image` rasterization. Images are processed via direct OCR. All extracted text is sanitized to remove document separators, filenames, and formatting artifacts before downstream processing.

**Stage 2 — Quantitative Engagement Prediction**: A LightGBM Regressor trained on 11,986 timestamped social media records [(Dataset Source)](https://www.kaggle.com/datasets/aviral342/social-media-engagement-dataset) generates a predicted engagement rate. The model uses a 26-feature leak-free pipeline with causal temporal lags ($t-1, t-2, t-7, t-14$), rolling statistics, platform encodings, sentiment-toxicity interaction terms, and user prior signals. All transformations are validated under 5-fold expanding `TimeSeriesSplit` cross-validation with Optuna hyperparameter optimization (20 trials). Local TreeSHAP attributions are computed per prediction to provide directional feature-level explanations.

**Stage 3 — Hybrid RAG Retrieval**: A modular retrieval engine fuses Dense Cosine semantic similarity with Sparse BM25 Okapi lexical scoring using Reciprocal Rank Fusion (RRF, $k=60$). Retrieved domain playbook chunks are reranked with a Cross-Encoder scoring model before being passed to the generative stage.

**Stage 4 — Gemini 2.5 Flash Prescriptive Synthesis**: The sanitized content, quantitative baseline, and reranked context are passed to Gemini 2.5 Flash with a domain-aware system instruction and an 8-point structured prompt. Outputs are constrained via `response_mime_type="application/json"` and a Pydantic `response_schema` to produce optimized opening hooks, alternative A/B variations, specific actionable copy revisions, and niche-appropriate hashtags. A deterministic domain-aware fallback synthesizer activates when the API is unavailable.

---

## Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                  Next.js 15 Client (TypeScript)                    │
│  Multi-file drag/drop • Ctrl+V clipboard capture • SHAP charts     │
│  RAGAS metrics • Retrieval trace inspector • JSON telemetry modal  │
└───────────────────────────┬────────────────────────────────────────┘
                            │  POST /api/v1/analyze (multipart/form-data)
                            ▼
┌────────────────────────────────────────────────────────────────────┐
│                   FastAPI Ingestion Gateway                         │
│  Payload validation • Extension whitelist • Size enforcement        │
│  Multi-tier extractor: pdfplumber → pytesseract OCR fallback       │
└──────────────┬─────────────────────────────┬───────────────────────┘
               │ 26-Feature Matrix            │ Sanitized Plaintext
               ▼                             ▼
┌─────────────────────────┐   ┌─────────────────────────────────────┐
│ LightGBM Predictive     │   │ Hybrid RAG Retrieval Engine          │
│ Engine (Champion Model) │   │ Dense Cosine + BM25 Okapi            │
│ Optuna 5-fold TSplit CV │   │ → RRF Fusion (k=60)                  │
│ TreeSHAP local values   │   │ → Cross-Encoder Reranker             │
│ Circuit-breaker fallback│   │ Domain Playbook Corpus               │
└──────────┬──────────────┘   └─────────────────┬───────────────────┘
           │ Engagement score                    │ Top-k Reranked Chunks
           │ + SHAP attributions                 │
           └─────────────────┬───────────────────┘
                             ▼
┌────────────────────────────────────────────────────────────────────┐
│           Gemini 2.5 Flash Generative AI Layer                      │
│  Domain-aware system instruction • 8-point structured prompt        │
│  Pydantic JSON schema enforcement (response_mime_type=application/json) │
│  RAGAS: Faithfulness ≥0.96 • Precision ≥0.94 • Recall ≥0.91       │
└────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, Recharts |
| Backend | FastAPI, Python 3.12, Pydantic v2 |
| ML Engine | LightGBM, Optuna, SHAP, scikit-learn |
| RAG Engine | `sentence-transformers`, `rank-bm25`, cross-encoder |
| Generative AI | Gemini 2.5 Flash (`google-genai` SDK) |
| PDF Extraction | `pdfplumber`, `pytesseract`, `pdf2image` |
| Testing | Pytest, HTTPX (8 tests, 100% pass rate) |

---

## Evaluation Assets

The model training pipeline exports six high-DPI diagnostic figures to `/backend/assets`:

| File | Description |
|---|---|
| `time_series_split.png` | 5-fold expanding-window temporal validation protocol |
| `eda_correlation_matrix.png` | Feature inter-correlation matrix across all 26 signals |
| `shap_feature_importance.png` | Global TreeSHAP directional attribution summary |
| `cv_metrics_comparison.png` | Fold-by-fold RMSE, MAE, and R² cross-validation benchmarks |
| `residuals_vs_predicted.png` | Residual error distribution and homoscedasticity diagnostics |
| `ragas_metrics_radar.png` | RAGAS multi-metric evaluation radar (threshold ≥ 0.90) |

These are viewable from the **Diagnostics** button in the application header.

---

## Quickstart

### Prerequisites
- Python 3.12+, Node.js 18+, npm
- A Google Gemini API key (obtain at [aistudio.google.com](https://aistudio.google.com))

### 1. Backend

```bash
cd backend

# Create virtualenv and install dependencies
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS / Linux

pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and insert your GEMINI_API_KEY

# Train model and export evaluation assets
python -m app.ml.train

# Run tests (8 tests, expected: all pass)
pytest tests/ -v

# Start API server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### API Reference
- Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- Health check: [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)
- Analysis endpoint: `POST http://localhost:8000/api/v1/analyze`

---

## Project Structure

```
social-media-content-analyzer/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints.py       # FastAPI routes and response models
│   │   ├── core/config.py            # Pydantic settings with .env loading
│   │   ├── ml/
│   │   │   ├── feature_pipeline.py   # 26-feature leak-free transformation
│   │   │   ├── train.py              # Optuna + TimeSeriesSplit training engine
│   │   │   └── models/               # Serialized champion and fallback models
│   │   ├── rag/hybrid_search.py      # Dense + BM25 + RRF + reranker
│   │   └── services/
│   │       ├── extractor.py          # Multi-file PDF and OCR ingestion
│   │       └── gemini_service.py     # Gemini 2.5 Flash structured synthesis
│   ├── assets/                       # Exported diagnostic evaluation figures
│   ├── tests/                        # Pytest test suite (8 tests)
│   ├── .env.example                  # Environment variable template
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/                      # Next.js App Router pages and layout
│   │   ├── components/               # Telemetry, insights, retrieval trace
│   │   └── lib/api.ts                # Typed API client
│   └── package.json
└── README.md
```

---

## Environment Variables

Create `backend/.env` from `backend/.env.example`:

```env
# Required: Google Gemini API key
GEMINI_API_KEY="your_key_here"

# Optional: Path to training dataset CSV
DATASET_PATH="path/to/Social Media Engagement Dataset.csv"

# Optional: Upload size limit in MB (default: 15)
MAX_UPLOAD_SIZE_MB=15
```

---

## License

MIT
