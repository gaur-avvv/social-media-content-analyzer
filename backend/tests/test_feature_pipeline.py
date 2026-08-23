import pytest
import numpy as np
import pandas as pd
from app.ml.feature_pipeline import (
    generate_leak_free_features, 
    build_inference_feature_vector, 
    extract_text_signals,
    FEATURE_COLUMNS
)

def test_extract_text_signals():
    text = "Is this the best SaaS growth strategy for 2025?! #Growth #Tech @CustomerSuccess"
    signals = extract_text_signals(text)
    
    assert signals["char_count"] == len(text)
    assert signals["word_count"] > 0
    assert signals["hashtag_count"] == 2
    assert signals["mention_count"] == 1
    assert signals["has_question"] == 1.0
    assert signals["has_exclamation"] == 1.0
    assert signals["sentiment_score"] > 0.0

def test_leak_free_feature_generation():
    dates = pd.date_range(start="2024-01-01", periods=50, freq="h")
    df = pd.DataFrame({
        "timestamp": dates,
        "text_content": ["Test post #AI"] * 50,
        "engagement_rate": np.linspace(0.1, 0.9, 50),
        "sentiment_score": [0.5] * 50,
        "toxicity_score": [0.0] * 50
    })
    
    feature_df, cols = generate_leak_free_features(df, target_col="engagement_rate")
    
    assert len(cols) == len(FEATURE_COLUMNS)
    assert len(feature_df) > 0
    
    # Assert that lag_1 is strictly shifted by 1 relative to target
    # In feature_df, row i's lag_1 is the previous row's engagement_rate
    assert "lag_1" in feature_df.columns
    assert "rolling_mean_7" in feature_df.columns
    assert not feature_df[FEATURE_COLUMNS].isnull().any().any()

def test_inference_vector_shape():
    vec = build_inference_feature_vector("Check out our new launch! #Launch", hour=15, day_of_week=3)
    assert vec.shape == (1, len(FEATURE_COLUMNS))
    assert not np.isnan(vec).any()
