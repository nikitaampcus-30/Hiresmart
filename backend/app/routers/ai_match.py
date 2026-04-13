from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

from app.services.matching import get_ai_match_details


router = APIRouter(prefix="/ai", tags=["AI"])


class AIMatchRequest(BaseModel):
    candidate_skills: List[str]
    job_skills: List[str]
    job_title: Optional[str] = None


class AIMatchResponse(BaseModel):
    match_percentage: int
    reasons: List[str]
    source: str


@router.post(
    "/match",
    response_model=AIMatchResponse,
    summary="Score candidate fit using Groq AI",
    description=(
        "Returns an AI-driven fit score and matching reasons for the given candidate skills "
        "against a job's required skills. Uses Groq Llama 3.3.70b if GROQ_API_KEY is configured, "
        "otherwise falls back to deterministic overlap scoring."
    ),
)
async def ai_match(request: AIMatchRequest):
    try:
        result = await get_ai_match_details(
            candidate_skills=request.candidate_skills,
            job_skills=request.job_skills,
            job_title=request.job_title,
        )
        return result
    except ValueError as exc:
        raise HTTPException(status_code=500, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"AI match failed: {exc}")
