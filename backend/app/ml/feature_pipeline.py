import re
import numpy as np
import pandas as pd
from typing import Tuple, List, Dict, Any

FEATURE_COLUMNS = [
    "lag_1",
    "lag_2",
    "lag_7",
    "lag_14",
    "rolling_mean_7",
    "rolling_std_7",
    "rolling_mean_14",
    "rolling_std_14",
    "hour_sin",
    "hour_cos",
    "day_of_week",
    "char_count",
    "word_count",
    "hashtag_count",
    "mention_count",
    "has_question",
    "has_exclamation",
    "uppercase_ratio",
    "sentiment_score",
    "toxicity_score",
    "user_past_sentiment_avg",
    "user_engagement_growth",
    "buzz_change_rate",
    "platform_encoded",
    "sentiment_toxicity_interaction",
    "char_density_score"
]

PLATFORM_MAP = {
    "twitter": 0,
    "x": 0,
    "instagram": 1,
    "reddit": 2,
    "linkedin": 3,
    "youtube": 4,
    "facebook": 5
}

def extract_text_signals(text: str) -> Dict[str, float]:
    """Extract linguistic and morphological signals from text for online inference."""
    text_str = str(text) if text else ""
    words = text_str.split()
    word_cnt = len(words)
    char_cnt = len(text_str)
    
    hashtags = len(re.findall(r"#\w+", text_str))
    mentions = len(re.findall(r"@\w+", text_str))
    has_q = 1.0 if "?" in text_str else 0.0
    has_excl = 1.0 if "!" in text_str else 0.0
    
    upper_chars = sum(1 for c in text_str if c.isupper())
    upper_ratio = (upper_chars / char_cnt) if char_cnt > 0 else 0.0
    
    pos_words = {
        "best", "love", "loving", "great", "awesome", "good", "amazing", "worth",
        "excited", "happy", "innovation", "helpful", "delight", "effective",
        "proven", "breakthrough", "revenue", "saved", "growth", "metric"
    }
    neg_words = {
        "bad", "subpar", "disappointed", "disappointing", "worst", "slow",
        "hate", "terrible", "waste", "bummed", "angry", "poor", "broken", "buggy"
    }
    
    lower_words = set(w.lower().strip(".,!?:;\"'()") for w in words)
    pos_count = len(lower_words.intersection(pos_words))
    neg_count = len(lower_words.intersection(neg_words))
    
    raw_sentiment = (pos_count - neg_count) / max(1, pos_count + neg_count)
    raw_toxicity = 0.75 if neg_count >= 2 else (0.35 if neg_count == 1 else 0.02)
    
    return {
        "char_count": float(char_cnt),
        "word_count": float(word_cnt),
        "hashtag_count": float(hashtags),
        "mention_count": float(mentions),
        "has_question": has_q,
        "has_exclamation": has_excl,
        "uppercase_ratio": float(round(upper_ratio, 4)),
        "sentiment_score": float(round(raw_sentiment, 4)),
        "toxicity_score": float(round(raw_toxicity, 4))
    }

def generate_leak_free_features(df: pd.DataFrame, target_col: str = "engagement_rate") -> Tuple[pd.DataFrame, List[str]]:
    """
    Constructs strictly causal, forward-only lag, statistical rolling, and interaction features.
    Guarantees zero data leakage across cross-validation and production inference.
    """
    df = df.copy()
    
    # 1. Standardize timestamp and sort forward in time
    if "timestamp" in df.columns:
        df["timestamp"] = pd.to_datetime(df["timestamp"])
        df = df.sort_values("timestamp").reset_index(drop=True)
    elif "date" in df.columns:
        df["timestamp"] = pd.to_datetime(df["date"])
        df = df.sort_values("timestamp").reset_index(drop=True)
    else:
        df["timestamp"] = pd.date_range(start="2024-01-01", periods=len(df), freq="h")

    # 2. Strictly past lag features on target variable
    for lag in [1, 2, 7, 14]:
        df[f"lag_{lag}"] = df[target_col].shift(lag)
        
    # 3. Past rolling statistics (shifted by 1 to prevent lookahead)
    df["rolling_mean_7"] = df[target_col].shift(1).rolling(window=7, min_periods=1).mean()
    df["rolling_std_7"] = df[target_col].shift(1).rolling(window=7, min_periods=1).std().fillna(0.0)
    df["rolling_mean_14"] = df[target_col].shift(1).rolling(window=14, min_periods=1).mean()
    df["rolling_std_14"] = df[target_col].shift(1).rolling(window=14, min_periods=1).std().fillna(0.0)
    
    # 4. Cyclical temporal encodings
    hours = df["timestamp"].dt.hour
    df["hour_sin"] = np.sin(2 * np.pi * hours / 24.0)
    df["hour_cos"] = np.cos(2 * np.pi * hours / 24.0)
    df["day_of_week"] = df["timestamp"].dt.dayofweek
    
    # 5. Text Signal Processing
    text_col = "text_content" if "text_content" in df.columns else ("text" if "text" in df.columns else None)
    if text_col:
        s_text = df[text_col].astype(str)
        df["char_count"] = s_text.str.len().astype(float)
        df["word_count"] = s_text.str.split().str.len().astype(float)
        df["hashtag_count"] = s_text.str.count(r"#\w+").astype(float)
        df["mention_count"] = s_text.str.count(r"@\w+").astype(float)
        df["has_question"] = s_text.str.contains(r"\?", regex=True).astype(float)
        df["has_exclamation"] = s_text.str.contains(r"!", regex=True).astype(float)
        
        upper_cnt = s_text.apply(lambda t: sum(1 for c in t if c.isupper()))
        df["uppercase_ratio"] = (upper_cnt / df["char_count"].replace(0, 1)).round(4).astype(float)
        
        if "sentiment_score" not in df.columns:
            df["sentiment_score"] = 0.0
        else:
            df["sentiment_score"] = pd.to_numeric(df["sentiment_score"], errors="coerce").fillna(0.0)

        if "toxicity_score" not in df.columns:
            df["toxicity_score"] = 0.0
        else:
            df["toxicity_score"] = pd.to_numeric(df["toxicity_score"], errors="coerce").fillna(0.0)
    else:
        for col in ["char_count", "word_count", "hashtag_count", "mention_count", "has_question", "has_exclamation", "uppercase_ratio", "sentiment_score", "toxicity_score"]:
            df[col] = 0.0

    # 6. User and Contextual Prior Signals (Dataset Native)
    for col in ["user_past_sentiment_avg", "user_engagement_growth", "buzz_change_rate"]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0.0)
        else:
            df[col] = 0.0

    # 7. Platform Categorical Encoding
    if "platform" in df.columns:
        df["platform_encoded"] = df["platform"].astype(str).str.lower().map(PLATFORM_MAP).fillna(0).astype(float)
    else:
        df["platform_encoded"] = 0.0

    # 8. Non-linear Interaction Signals
    df["sentiment_toxicity_interaction"] = (df["sentiment_score"] * (1.0 - df["toxicity_score"])).astype(float)
    df["char_density_score"] = (df["char_count"] / (df["word_count"] + 1.0)).round(3).astype(float)

    # Drop initial rows containing NaNs from historical lag shift operations
    feature_df = df.dropna(subset=FEATURE_COLUMNS + [target_col]).reset_index(drop=True)
    return feature_df, FEATURE_COLUMNS

def build_inference_feature_vector(
    text: str,
    hour: int = 14,
    day_of_week: int = 2,
    platform: str = "twitter",
    historical_priors: Dict[str, float] = None
) -> np.ndarray:
    """Builds a vectorized feature matrix for real-time inference."""
    signals = extract_text_signals(text)
    
    priors = historical_priors or {
        "lag_1": 0.162,
        "lag_2": 0.158,
        "lag_7": 0.165,
        "lag_14": 0.160,
        "rolling_mean_7": 0.161,
        "rolling_std_7": 0.038,
        "rolling_mean_14": 0.160,
        "rolling_std_14": 0.041,
        "user_past_sentiment_avg": 0.120,
        "user_engagement_growth": 0.045,
        "buzz_change_rate": 2.50
    }
    
    hour_sin = float(np.sin(2 * np.pi * hour / 24.0))
    hour_cos = float(np.cos(2 * np.pi * hour / 24.0))
    platform_code = float(PLATFORM_MAP.get(platform.lower(), 0))
    
    sent = signals["sentiment_score"]
    tox = signals["toxicity_score"]
    sent_tox_int = float(sent * (1.0 - tox))
    char_density = float(round(signals["char_count"] / (signals["word_count"] + 1.0), 3))
    
    vector = [
        float(priors.get("lag_1", 0.162)),
        float(priors.get("lag_2", 0.158)),
        float(priors.get("lag_7", 0.165)),
        float(priors.get("lag_14", 0.160)),
        float(priors.get("rolling_mean_7", 0.161)),
        float(priors.get("rolling_std_7", 0.038)),
        float(priors.get("rolling_mean_14", 0.160)),
        float(priors.get("rolling_std_14", 0.041)),
        hour_sin,
        hour_cos,
        float(day_of_week),
        signals["char_count"],
        signals["word_count"],
        signals["hashtag_count"],
        signals["mention_count"],
        signals["has_question"],
        signals["has_exclamation"],
        signals["uppercase_ratio"],
        sent,
        tox,
        float(priors.get("user_past_sentiment_avg", 0.120)),
        float(priors.get("user_engagement_growth", 0.045)),
        float(priors.get("buzz_change_rate", 2.50)),
        platform_code,
        sent_tox_int,
        char_density
    ]
    
    return np.array([vector], dtype=np.float32)
