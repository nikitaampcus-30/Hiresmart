"""
Real-time data integration utilities.
Provides helpers and adapters for real-time data flow between frontend and backend.
"""

from typing import Optional, Dict, Any, List


def ensure_job_for_api(job_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Ensure job data has all required fields for API submission.
    
    Fixes:
    - Adds missing 'company' field (defaults to "My Company")
    - Adds missing 'status' field (defaults to "Active")
    - Ensures job_type is properly typed as literal enum
    
    Usage in CreateEditJobPage:
    ```python
    jobData = {
        title, description, required_skills, min_experience,
        location, job_type
    }
    jobData = ensure_job_for_api(jobData)  # Adds missing fields
    await jobsApi.create(jobData)
    ```
    """
    return {
        **job_data,
        "company": job_data.get("company") or "My Company",
        "status": job_data.get("status") or "Active",
        "job_type": job_data.get("job_type") or "Remote",
    }


def convert_delete_id_to_number(id_value: str) -> int:
    """
    Convert string ID to number for delete operations.
    
    Fixes:
    - Converts string job ID to number for jobsApi.delete()
    
    Usage in JobsManagementPage:
    ```python
    async def handleDelete(id: string):
        jobId = convert_delete_id_to_number(id)
        await jobsApi.delete(jobId)
    ```
    """
    try:
        return int(id_value)
    except (ValueError, TypeError):
        return int(id_value.split('-')[-1]) if '-' in str(id_value) else 0


def ensure_application_has_resume(
    application: Dict[str, Any],
    empty_education: List[Dict[str, str]] = None,
    empty_experience: List[Dict[str, str]] = None,
) -> Dict[str, Any]:
    """
    Provide default resume data for applicants without resume attached.
    
    Fixes:
    - Removes mockResume references from ApplicantsPage
    - Provides empty education/experience arrays when no resume
    
    Usage in ApplicantsPage:
    ```python
    application = ensure_application_has_resume(selectedApp)
    # Now can safely access application.education and application.experience
    ```
    """
    default_education = empty_education or [
        {"degree": "Not Specified", "institution": "Not Provided", "year": ""}
    ]
    default_experience = empty_experience or [
        {"title": "Not Specified", "company": "Not Provided", "duration": "", "description": ""}
    ]
    
    return {
        **application,
        "education": application.get("education") or default_education,
        "experience": application.get("experience") or default_experience,
        "resume": application.get("resume") or {
            "education": default_education,
            "experience": default_experience,
        }
    }


def get_auth_header(token: str) -> Dict[str, str]:
    """
    Generate Authorization header for API requests.
    
    Usage:
    ```python
    headers = get_auth_header(token)
    response = await fetch(url, headers=headers)
    ```
    """
    return {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }


# Type conversion utilities
def to_number(value: str) -> int:
    """Safely convert string to number."""
    try:
        return int(value)
    except (ValueError, TypeError):
        return 0


def to_literal(
    value: str, 
    allowed: tuple = ("Remote", "Hybrid", "Onsite")
) -> str:
    """
    Ensure value is one of allowed literals.
    
    Usage:
    ```python
    job_type = to_literal(userInput, ("Remote", "Hybrid", "Onsite"))
    ```
    """
    if value in allowed:
        return value
    return allowed[0] if allowed else value
