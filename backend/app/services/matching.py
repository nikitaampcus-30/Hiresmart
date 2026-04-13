from typing import Any, Dict, List

from app.core.config import settings
from app.services.groq_client import get_groq_match_insights


def score_candidate_for_job(candidate_skills: List[str], job_skills: List[str]) -> int:
    matches = set(candidate_skills) & set(job_skills)
    return int(len(matches) / max(len(job_skills), 1) * 100)


def get_match_reasons(candidate_skills: List[str], job_skills: List[str]) -> List[str]:
    return [f"Matched on {skill}" for skill in sorted(set(candidate_skills) & set(job_skills))]


async def get_ai_match_details(
    candidate_skills: List[str],
    job_skills: List[str],
    job_title: str | None = None,
) -> Dict[str, Any]:
    fallback = {
        "match_percentage": score_candidate_for_job(candidate_skills, job_skills),
        "reasons": get_match_reasons(candidate_skills, job_skills),
        "source": "fallback",
    }

    if not settings.groq_api_key:
        return fallback

    try:
        insights = await get_groq_match_insights(candidate_skills, job_skills, job_title)
        if insights["match_percentage"] <= 0:
            insights["match_percentage"] = fallback["match_percentage"]
        if not insights["reasons"]:
            insights["reasons"] = fallback["reasons"]
        return {
            "match_percentage": insights["match_percentage"],
            "reasons": insights["reasons"],
            "source": "groq",
        }
    except Exception:
        return fallback
