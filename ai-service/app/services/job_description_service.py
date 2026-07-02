import json
import logging
from app.clients.openai_client import groq_client
from app.schemas.job_description import JobDescriptionRequest, JobDescriptionResponse
from fastapi import HTTPException, status

logger = logging.getLogger("vms-ai-service.job-description-service")

class JobDescriptionService:
    @staticmethod
    def _clean_json_response(raw_text: str) -> str:
        text = raw_text.strip()
        if text.startswith("```"):
            lines = text.splitlines()
            if lines[0].startswith("```"):
                lines = lines[1:]
            if lines[-1].startswith("```"):
                lines = lines[:-1]
            text = "\n".join(lines).strip()
        return text

    @classmethod
    def generate_and_save_jd(cls, request: JobDescriptionRequest) -> JobDescriptionResponse:
        logger.info(f"Generating job description for title: '{request.jobTitle}'")

        # 1. Prepare Prompts
        messages = [
            {"role": "system", "content": JOB_DESCRIPTION_SYSTEM_PROMPT},
            {"role": "user", "content": build_job_description_user_prompt(request.model_dump())}
        ]

        # 2. Call LLM (with automatic Groq to Gemini fallback)
        try:
            raw_response = groq_client.generate_chat_completion(
                messages=messages,
                response_format={"type": "json_object"}
            )
        except Exception as e:
            logger.error(f"Failed to generate job description via LLM: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"AI completion failed: {str(e)}"
            )

        # 3. Clean and parse JSON
        cleaned_response = cls._clean_json_response(raw_response)
        try:
            parsed_data = json.loads(cleaned_response)
        except Exception as e:
            logger.error(f"Failed to parse JSON response: {str(e)}. Cleaned Raw: {cleaned_response}")
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="AI returned invalid JSON layout."
            )

        # 4. Construct response DTO directly without MongoDB saving
        return JobDescriptionResponse(
            id="ai-generated",
            summary=parsed_data.get("summary", ""),
            responsibilities=parsed_data.get("responsibilities", []),
            requiredSkills=parsed_data.get("requiredSkills", []),
            preferredSkills=parsed_data.get("preferredSkills", []),
            qualification=parsed_data.get("qualification", ""),
            experience=request.experience,
            benefits=parsed_data.get("benefits", []),
            aboutClient=parsed_data.get("aboutClient"),
            equalOpportunityStatement=parsed_data.get("equalOpportunityStatement")
        )

# Import build_job_description_user_prompt and JOB_DESCRIPTION_SYSTEM_PROMPT at bottom to avoid circular dependencies
from app.prompts.job_description_prompt import JOB_DESCRIPTION_SYSTEM_PROMPT, build_job_description_user_prompt
job_description_service = JobDescriptionService()
