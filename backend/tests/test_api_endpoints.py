import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_health_check_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "champion_model_loaded" in data

@pytest.mark.asyncio
async def test_analyze_direct_text():
    payload = {
        "text": "Why do most startups fail in pre-launch marketing? Here are 3 steps to fix it. #Growth #Startups",
        "hour": 14,
        "day_of_week": 2
    }
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/v1/analyze", data=payload)
    
    assert response.status_code == 200
    data = response.json()
    assert "trace_id" in data
    assert "ml_engine_output" in data
    assert "predicted_engagement_score" in data["ml_engine_output"]
    assert "shap_attributions" in data["ml_engine_output"]
    assert "rag_retrieval_trace" in data
    assert len(data["rag_retrieval_trace"]["chunks"]) > 0
    assert "prescriptive_ai_output" in data
    assert data["prescriptive_ai_output"]["content_quality_score"] > 0

@pytest.mark.asyncio
async def test_analyze_multi_file_upload():
    dummy_text_file = ("playbook.txt", b"Front load the core tension within 80 characters for viral reach.", "text/plain")
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/analyze",
            files={"files": dummy_text_file}
        )
    assert response.status_code == 200
    data = response.json()
    assert data["ingestion_metadata"]["total_files"] == 1
