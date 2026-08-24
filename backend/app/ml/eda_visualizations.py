import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from app.core.config import settings

def ensure_assets_dirs():
    dirs = [
        settings.ASSETS_DIR,
        os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "assets"),
        r"C:\Users\Dell\Desktop\social-media-content-analyzer\assets"
    ]
    for d in dirs:
        if d:
            os.makedirs(d, exist_ok=True)
    return dirs

def save_figure(fig, filename: str):
    dirs = ensure_assets_dirs()
    for d in dirs:
        try:
            p = os.path.join(d, filename)
            fig.savefig(p, dpi=300, bbox_inches="tight")
        except Exception as e:
            print(f"Notice saving {filename} to {d}: {e}")
    plt.close(fig)
    print(f"Exported visualization: {filename}", flush=True)

def generate_eda_visualizations(df: pd.DataFrame):
    """
    Comprehensive Exploratory Data Analysis & Visualizations before model training:
    1. Platform vs Engagement Rate Distribution
    2. Temporal Posting Dynamics (Hourly & Day-of-Week Patterns)
    3. Sentiment & Toxicity Interaction on Engagement
    4. Text & Metadata Feature Distributions
    """
    sns.set_theme(style="whitegrid", font="sans-serif")

    # 1. Platform vs Engagement Rate Boxplot
    if "platform" in df.columns and "engagement_rate" in df.columns:
        fig, ax = plt.subplots(figsize=(9, 5), dpi=300)
        sns.boxplot(
            data=df,
            x="platform",
            y="engagement_rate",
            hue="platform",
            palette="Blues_r",
            legend=False,
            showfliers=False,
            ax=ax
        )
        ax.set_title("Pre-Training EDA: Engagement Rate Distribution by Social Media Platform", fontsize=12, fontweight="bold", pad=12)
        ax.set_xlabel("Platform", fontsize=10, fontweight="bold")
        ax.set_ylabel("Engagement Rate", fontsize=10, fontweight="bold")
        save_figure(fig, "eda_platform_distribution.png")

    # 2. Temporal Posting Dynamics (Hourly & Day-of-Week Patterns)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4.5), dpi=300)
    if "timestamp" in df.columns:
        df_temp = df.copy()
        df_temp["timestamp"] = pd.to_datetime(df_temp["timestamp"], errors="coerce")
        df_temp["hour"] = df_temp["timestamp"].dt.hour
        hourly_eng = df_temp.groupby("hour")["engagement_rate"].mean().reset_index()
        sns.lineplot(data=hourly_eng, x="hour", y="engagement_rate", marker="o", color="#0284c7", ax=ax1, linewidth=2.2)
        ax1.set_title("Mean Engagement Rate by Hour of Day (UTC)", fontsize=11, fontweight="bold")
        ax1.set_xlabel("Hour (0-23)", fontsize=9)
        ax1.set_ylabel("Average Engagement Rate", fontsize=9)
        ax1.set_xticks(range(0, 24, 2))
    
    if "day_of_week" in df.columns:
        dow_col = df["day_of_week"]
        if pd.api.types.is_numeric_dtype(dow_col):
            day_map = {0: "Mon", 1: "Tue", 2: "Wed", 3: "Thu", 4: "Fri", 5: "Sat", 6: "Sun"}
            dow_series = dow_col.map(day_map)
        else:
            dow_series = dow_col.astype(str)
        
        daily_eng = df.groupby(dow_series)["engagement_rate"].mean().reset_index()
        sns.barplot(data=daily_eng, x="day_of_week", y="engagement_rate", hue="day_of_week", palette="crest", legend=False, ax=ax2)
        ax2.set_title("Mean Engagement Rate by Day of Week", fontsize=11, fontweight="bold")
        ax2.set_xlabel("Day of Week", fontsize=9)
        ax2.set_ylabel("Average Engagement Rate", fontsize=9)

    save_figure(fig, "eda_temporal_dynamics.png")

    # 3. Sentiment & Toxicity Interaction Scatter / Density
    if "sentiment_score" in df.columns and "toxicity_score" in df.columns:
        fig, ax = plt.subplots(figsize=(9, 5), dpi=300)
        subset = df.sample(min(1200, len(df)), random_state=42)
        scatter = ax.scatter(
            subset["sentiment_score"],
            subset["toxicity_score"],
            c=subset["engagement_rate"],
            cmap="viridis",
            alpha=0.65,
            s=22,
            edgecolor="none"
        )
        cbar = plt.colorbar(scatter, ax=ax)
        cbar.set_label("Engagement Rate", fontsize=9, fontweight="bold")
        ax.set_title("Pre-Training EDA: Sentiment Score vs. Toxicity vs. Engagement Rate", fontsize=12, fontweight="bold", pad=12)
        ax.set_xlabel("Sentiment Polarity (-1.0 Negative to +1.0 Positive)", fontsize=10)
        ax.set_ylabel("Toxicity Score (0.0 to 1.0)", fontsize=10)
        save_figure(fig, "eda_sentiment_toxicity_density.png")

    # 4. Text & Metadata Feature Distributions
    fig, ((ax1, ax2), (ax3, ax4)) = plt.subplots(2, 2, figsize=(11, 7.5), dpi=300)
    
    if "text_content" in df.columns:
        char_lens = df["text_content"].fillna("").astype(str).str.len()
        sns.histplot(char_lens, bins=35, color="#0284c7", kde=True, ax=ax1)
        ax1.set_title("Character Count Distribution", fontsize=10, fontweight="bold")
        ax1.set_xlabel("Characters per Post")

        word_lens = df["text_content"].fillna("").astype(str).apply(lambda x: len(x.split()))
        sns.histplot(word_lens, bins=35, color="#0d9488", kde=True, ax=ax2)
        ax2.set_title("Word Count Distribution", fontsize=10, fontweight="bold")
        ax2.set_xlabel("Words per Post")

    if "likes_count" in df.columns:
        sns.histplot(np.log1p(df["likes_count"]), bins=35, color="#6366f1", kde=True, ax=ax3)
        ax3.set_title("Log-Transformed Likes Count", fontsize=10, fontweight="bold")
        ax3.set_xlabel("log(1 + Likes)")

    if "engagement_rate" in df.columns:
        sns.histplot(df["engagement_rate"], bins=35, color="#e11d48", kde=True, ax=ax4)
        ax4.set_title("Target Engagement Rate Distribution", fontsize=10, fontweight="bold")
        ax4.set_xlabel("Engagement Rate")

    plt.tight_layout()
    save_figure(fig, "eda_feature_distributions.png")

if __name__ == "__main__":
    path = settings.DATASET_PATH
    if os.path.exists(path):
        raw_df = pd.read_csv(path)
        generate_eda_visualizations(raw_df)
    else:
        print("Dataset not found at configured path.")
