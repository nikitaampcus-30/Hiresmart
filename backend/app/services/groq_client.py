import re
from typing import Any, Dict, List

import httpx

from app.core.config import settings


def _format_skill_list(skills: List[str]) -> str:
    return ", ".join(sorted(skills)) if skills else "none"


def _build_match_prompt(
    candidate_skills: List[str],
    job_skills: List[str],
    job_title: str | None = None,
) -> str:
    title_line = f"Job title: {job_title}\n" if job_title else ""
    return (
        "You are an expert hiring assistant.\n"
        "Compare the candidate's skills with the job's required skills and produce a simple, machine-readable score.\n"
        "Respond exactly in the following format:\n"
        "MATCH_PERCENTAGE: <integer 0-100>\n"
        "REASONS:\n"
        "- <reason 1>\n"
        "- <reason 2>\n"
        "Candidate skills: "
        f"{_format_skill_list(candidate_skills)}\n"
        "Job skills: "
        f"{_format_skill_list(job_skills)}\n"
        f"{title_line}"
        "Only include the score and a short list of reasons."
    )


def _extract_text_from_response(response: Dict[str, Any]) -> str:
    if not isinstance(response, dict):
        raise ValueError("Unexpected Groq response format")

    output = response.get("output")
    if isinstance(output, str):
        return output
    if isinstance(output, list):
        return " ".join(str(item) for item in output if item is not None)

    results = response.get("results")
    if isinstance(results, list) and results:
        first = results[0]
        if isinstance(first, dict):
            nested = first.get("output")
            if isinstance(nested, str):
                return nested
            if isinstance(nested, list):
                return " ".join(str(item) for item in nested if item is not None)

    raise ValueError("Unable to parse Groq response payload")


def _parse_match_response(text: str) -> Dict[str, Any]:
    match_percentage = None
    reasons: List[str] = []

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        if line.lower().startswith("match_percentage:"):
            digits = re.sub(r"[^0-9]", "", line)
            if digits:
                match_percentage = min(100, max(0, int(digits)))
            continue

        if line.startswith("-"):
            reason = line.lstrip("- ").strip()
            if reason:
                reasons.append(reason)
            continue

        if line.lower().startswith("reasons:"):
            continue

    return {
        "match_percentage": match_percentage if match_percentage is not None else 0,
        "reasons": reasons,
    }


async def _call_groq(prompt: str) -> str:
    if not settings.groq_api_key:
        raise ValueError("GROQ_API_KEY is not configured")

    url = f"{settings.groq_base_url}/models/{settings.groq_model}/outputs"
    headers = {
        "Authorization": f"Bearer {settings.groq_api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "input": prompt,
        "temperature": 0.0,
        "top_p": 1.0,
        "max_output_tokens": 150,
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, json=payload, headers=headers)
        response.raise_for_status()
        return _extract_text_from_response(response.json())


async def get_groq_match_insights(
    candidate_skills: List[str],
    job_skills: List[str],
    job_title: str | None = None,
) -> Dict[str, Any]:
    prompt = _build_match_prompt(candidate_skills, job_skills, job_title)
    raw_text = await _call_groq(prompt)
    return _parse_match_response(raw_text)
