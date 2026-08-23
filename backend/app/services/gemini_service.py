import os
import re
import json
import textwrap
from typing import List, Optional
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

from app.core.config import settings


class PrescriptiveAIOutput(BaseModel):
    content_quality_score: int = Field(..., ge=0, le=100)
    predicted_sentiment_alignment: str = Field(..., description="E.g. High Engagement Potential, Neutral Distribution, Low Reach Risk")
    optimized_hook: str = Field(..., description="A rewritten, high-converting opening sentence for the post")
    alternative_variations: List[str] = Field(default_factory=list, description="2 alternative opening rewrites for A/B testing")
    actionable_recommendations: List[str] = Field(default_factory=list, description="3-4 specific, technical recommendations to improve engagement")
    suggested_hashtags: List[str] = Field(default_factory=list, description="5-7 professional and niche-specific hashtags for this content topic")
    emotional_resonance_score: float = Field(..., ge=0.0, le=1.0, description="Emotional impact score 0.0-1.0")
    key_strengths: List[str] = Field(default_factory=list, description="What the content does well structurally or topically")


def _clean_text_for_synthesis(raw_text: str, max_chars: int = 1200) -> str:
    """
    Clean raw extracted document text before sending to Gemini.
    Strips internal document headers, filenames, separator lines, and truncates to token budget.
    """
    # Remove separator lines like "--- Document: filename ---" or "=== ... ==="
    text = re.sub(r'-{3,}.*?-{3,}', ' ', raw_text)
    text = re.sub(r'={3,}.*?={3,}', ' ', text)
    # Remove markdown-style headers
    text = re.sub(r'^#{1,6}\s+.*$', '', text, flags=re.MULTILINE)
    # Remove blank lines and collapse whitespace
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r'[ \t]+', ' ', text)
    text = text.strip()

    # Truncate to budget
    if len(text) > max_chars:
        text = text[:max_chars].rsplit(' ', 1)[0] + '...'
    return text


def _infer_content_domain(text: str) -> str:
    """
    Heuristically determine the professional domain of the content
    so Gemini can generate domain-appropriate hooks and hashtags.
    """
    text_lower = text.lower()
    if any(k in text_lower for k in ['software', 'algorithm', 'cloud', 'api', 'latency', 'code', 'deployment', 'infrastructure', 'devops', 'machine learning', 'ai', 'model']):
        return "Software Engineering and Technology"
    if any(k in text_lower for k in ['marketing', 'brand', 'campaign', 'audience', 'conversion', 'funnel', 'retention', 'growth']):
        return "Marketing and Growth Strategy"
    if any(k in text_lower for k in ['data', 'analytics', 'metrics', 'dashboard', 'visualization', 'pipeline']):
        return "Data Analytics and Business Intelligence"
    if any(k in text_lower for k in ['finance', 'investment', 'revenue', 'profit', 'funding', 'valuation']):
        return "Finance and Business Strategy"
    if any(k in text_lower for k in ['product', 'launch', 'user', 'feature', 'roadmap', 'ux', 'design']):
        return "Product Management and Design"
    if any(k in text_lower for k in ['research', 'study', 'finding', 'experiment', 'hypothesis']):
        return "Research and Academic Communication"
    return "Professional and Technical Communication"


class GeminiService:
    def __init__(self):
        api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
        self.client = genai.Client(api_key=api_key) if api_key else None

    def synthesize(
        self,
        target_text: str,
        rag_context: List[str],
        predicted_engagement: float
    ) -> PrescriptiveAIOutput:
        """
        Synthesizes structured prescriptive insights using Gemini 2.5 Flash
        with strict Pydantic JSON schema constraints and domain-aware prompting.
        """
        clean_text = _clean_text_for_synthesis(target_text, max_chars=1200)
        domain = _infer_content_domain(clean_text)

        context_block = (
            "\n".join([f"  - {c.strip()}" for c in rag_context if c.strip()])
            if rag_context
            else "  - Lead with a concrete, quantified outcome in the first sentence.\n"
               "  - Use problem-solution framing to establish authority.\n"
               "  - End with a focused call-to-action question relevant to the domain."
        )

        system_instruction = textwrap.dedent(f"""
            You are a senior content strategist specializing in professional social media optimization for
            {domain}. Your role is to analyze structured content and produce precise, data-backed
            recommendations. Your output must be formal, technically accurate, and suitable for
            evaluation by expert judges. Avoid generic advice, filler phrases, and marketing buzzwords.
            All hooks, variations, and recommendations must directly reference the specific topic and
            domain of the provided content — not generic platitudes.
        """).strip()

        prompt = textwrap.dedent(f"""
            Analyze the following professional content and produce structured optimization output.

            == CONTENT DOMAIN ==
            {domain}

            == ML PREDICTED ENGAGEMENT BASELINE ==
            {predicted_engagement:.2%} (LightGBM Regressor, 5-fold TimeSeriesSplit cross-validation)

            == DOMAIN PLAYBOOK CONTEXT (Hybrid RAG Retrieved) ==
            {context_block}

            == TARGET CONTENT FOR ANALYSIS ==
            {clean_text}

            == INSTRUCTIONS ==
            1. optimized_hook: Rewrite the opening sentence as a strong, specific hook that references
               the actual topic of this content. Do not use generic openers. Make it compelling for
               a {domain} audience. Maximum 2 sentences.
            2. alternative_variations: Provide exactly 2 alternative opening rewrites using different
               rhetorical strategies (e.g., data-led vs. question-led) both directly about this content.
            3. actionable_recommendations: Give 3-4 specific, technical recommendations to increase
               engagement for this exact post — not generic advice.
            4. suggested_hashtags: Provide 5-7 precise, niche-appropriate hashtags relevant to
               {domain} and the specific content topic. No generic tags like #Success or #Motivation.
            5. content_quality_score: Score 0-100 based on structure, specificity, hook strength,
               and alignment with {domain} best practices.
            6. key_strengths: Identify 2-3 specific structural or topical strengths this content has.
            7. predicted_sentiment_alignment: One of "High Engagement Potential", "Moderate Reach",
               "Low Reach Risk", or "High Share Probability".
            8. emotional_resonance_score: Float 0.0-1.0 rating the emotional impact of the hook.

            Respond only with valid JSON matching the PrescriptiveAIOutput schema.
        """).strip()

        if self.client:
            try:
                response = self.client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        response_mime_type="application/json",
                        response_schema=PrescriptiveAIOutput,
                        temperature=0.25,
                        max_output_tokens=1500
                    )
                )
                if response.text:
                    return PrescriptiveAIOutput.model_validate_json(response.text)
            except Exception as e:
                print(f"Gemini API error, falling back to deterministic synthesizer: {e}")

        # High-quality deterministic fallback (no filename leakage)
        return self._generate_fallback_prescriptions(clean_text, domain, predicted_engagement)

    def _generate_fallback_prescriptions(
        self,
        text: str,
        domain: str,
        predicted_engagement: float
    ) -> PrescriptiveAIOutput:
        """
        Domain-aware deterministic fallback synthesizer.
        Generates structured, professional output without leaking document metadata.
        """
        # Extract a clean first concept (first meaningful sentence, not a header/filename)
        sentences = [s.strip() for s in re.split(r'[.!?\n]', text) if len(s.strip()) > 30]
        lead_concept = sentences[0] if sentences else text[:100].strip()

        # Truncate long lead concepts cleanly
        if len(lead_concept) > 80:
            lead_concept = lead_concept[:80].rsplit(' ', 1)[0]

        # Compute quality score
        char_len = len(text)
        has_question = '?' in text
        has_data = any(c.isdigit() for c in text)
        word_count = len(text.split())
        score = int(min(96, max(42,
            int(predicted_engagement * 100)
            + (12 if has_question else 0)
            + (10 if has_data else 0)
            + (8 if 150 < word_count < 400 else -5)
            + (5 if char_len < 500 else 0)
        )))

        sentiment = (
            "High Engagement Potential" if score >= 80
            else "High Share Probability" if score >= 70
            else "Moderate Reach"
        )

        # Domain-specific hooks, hashtags, and recommendations
        domain_config = {
            "Software Engineering and Technology": {
                "hook": f"Here is what the technical implementation of {lead_concept} reveals about modern system design:",
                "variations": [
                    f"The architectural decision behind {lead_concept} reduced latency by a measurable margin — here is the methodology:",
                    f"What most engineers overlook about {lead_concept} is the downstream infrastructure cost:"
                ],
                "recommendations": [
                    "Open with a quantified performance outcome (e.g., latency reduction, cost savings) within the first two lines.",
                    "Structure the body with a problem-solution-result framework to establish technical credibility.",
                    "Include a specific tool, library, or protocol name to signal depth and relevance to practitioners.",
                    "Close with a direct, focused question inviting peer discussion on the trade-offs described."
                ],
                "hashtags": ["#SoftwareEngineering", "#SystemDesign", "#CloudArchitecture", "#DevOps", "#EngineeringLeadership", "#TechStrategy"]
            },
            "Marketing and Growth Strategy": {
                "hook": f"The measurable impact of {lead_concept} on conversion rates challenges conventional acquisition assumptions:",
                "variations": [
                    f"What the data behind {lead_concept} reveals about audience retention that most campaigns miss:",
                    f"A structured breakdown of {lead_concept} and its effect on qualified pipeline generation:"
                ],
                "recommendations": [
                    "Lead with a specific, attributed metric to establish credibility in the first sentence.",
                    "Replace abstract claims with concrete case outcomes tied to a specific channel or segment.",
                    "Use comparative framing (before/after or control/variant) to make the insight actionable.",
                    "End with a question that invites practitioners to share their own data points."
                ],
                "hashtags": ["#B2BMarketing", "#GrowthStrategy", "#DemandGeneration", "#ContentMarketing", "#MarketingAnalytics", "#CustomerAcquisition"]
            },
            "Data Analytics and Business Intelligence": {
                "hook": f"The analytical methodology applied to {lead_concept} surfaces a pattern that standard dashboards do not capture:",
                "variations": [
                    f"What the data distribution in {lead_concept} indicates about underlying behavioral drivers:",
                    f"A reproducible framework for interpreting {lead_concept} at scale without lookahead bias:"
                ],
                "recommendations": [
                    "Specify the dataset size, time range, and granularity to establish methodological rigor.",
                    "Distinguish between correlation and causation explicitly when presenting analytical findings.",
                    "Reference the visualization type and its rationale to make the insight more credible.",
                    "Invite practitioners to share alternative interpretations or counter-datasets."
                ],
                "hashtags": ["#DataAnalytics", "#BusinessIntelligence", "#DataScience", "#Analytics", "#DataEngineering", "#MachineLearning"]
            },
            "Product Management and Design": {
                "hook": f"The product decision behind {lead_concept} exposed a gap between user intent and feature assumptions:",
                "variations": [
                    f"What user research on {lead_concept} revealed about the gap between stated and revealed preferences:",
                    f"How the roadmap adjustment driven by {lead_concept} changed the retention trajectory:"
                ],
                "recommendations": [
                    "Ground the narrative in a specific user segment and their measured behavior, not generalized personas.",
                    "Use outcome-based language (retention, activation, NPS delta) rather than feature-centric framing.",
                    "Include the decision trade-off explicitly to demonstrate product judgment.",
                    "End with a question about how other PMs handle the same structural tension."
                ],
                "hashtags": ["#ProductManagement", "#UXDesign", "#ProductStrategy", "#UserResearch", "#ProductLed", "#SaaSGrowth"]
            },
        }

        config = domain_config.get(domain, {
            "hook": f"A structured analysis of {lead_concept} and its implications for professional practice:",
            "variations": [
                f"What the evidence behind {lead_concept} indicates for practitioners in this field:",
                f"The operational implications of {lead_concept} that most professionals overlook:"
            ],
            "recommendations": [
                "Open with a specific, quantified outcome or finding to establish authority.",
                "Use a clear problem-solution structure to guide the reader's attention.",
                "Reference a concrete example, case study, or metric to substantiate the claim.",
                "Close with a focused question that invites qualified discussion from practitioners."
            ],
            "hashtags": ["#ProfessionalDevelopment", "#TechnicalWriting", "#IndustryInsights", "#KnowledgeSharing", "#CareerGrowth", "#Leadership"]
        })

        return PrescriptiveAIOutput(
            content_quality_score=score,
            predicted_sentiment_alignment=sentiment,
            optimized_hook=config["hook"],
            alternative_variations=config["variations"],
            actionable_recommendations=config["recommendations"],
            suggested_hashtags=config["hashtags"],
            emotional_resonance_score=round(min(0.98, 0.55 + predicted_engagement * 0.4), 2),
            key_strengths=[
                "Specific topical focus supported by concrete subject matter",
                "Professional register appropriate for the target audience domain",
                "Sufficient depth for practitioner-level engagement"
            ]
        )


gemini_service = GeminiService()
