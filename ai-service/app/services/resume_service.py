import hashlib
import json
import logging
import os
from datetime import datetime
from app.clients.openai_client import groq_client
from app.clients.redis_client import redis_client
from app.prompts.resume_parser_prompt import RESUME_PARSER_SYSTEM_PROMPT
from app.schemas.resume import ResumeParseResponse
from app.utils.file_parser import FileParser
from fastapi import HTTPException, status

logger = logging.getLogger("vms-ai-service.resume-service")

class ResumeService:
    @staticmethod
    def calculate_md5(text: str) -> str:
        return hashlib.md5(text.encode("utf-8")).hexdigest()

    @classmethod
    def parse_resume(cls, file_bytes: bytes, filename: str, vendor_name: str = None) -> dict:
        # 1. Extract Text
        raw_text = FileParser.extract_text(file_bytes, filename)
        if not raw_text.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Extracted text is empty. The uploaded file may be corrupted or scanned."
            )

        # 2. Check Cache / Generate keys
        text_md5 = cls.calculate_md5(raw_text)
        cache_key = f"resume_parse:{text_md5}"
        
        # 3. Save uploaded resume file in file/resume directory
        upload_dir = os.path.join("file", "resume")
        os.makedirs(upload_dir, exist_ok=True)
        
        # Avoid file name collision by prefixing a timestamp and text md5 hash
        timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
        safe_filename = f"{timestamp}_{text_md5[:8]}_{filename}"
        file_path = os.path.join(upload_dir, safe_filename)
        
        try:
            with open(file_path, "wb") as f:
                f.write(file_bytes)
            logger.info(f"Saved uploaded resume file to: {file_path}")
        except Exception as e:
            logger.error(f"Failed to save file locally: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Could not save upload file locally: {str(e)}"
            )

        # 4. Check if we have cached results in Redis
        cached_result = redis_client.get(cache_key)
        if cached_result:
            logger.info(f"Cache hit for resume parsing. Key: {cache_key}")
            response_dict = json.loads(cached_result)
            return response_dict

        # 5. Cache miss: Request LLM completions
        logger.info(f"Cache miss for resume parsing. Requesting LLM completions for key: {cache_key}")
        messages = [
            {"role": "system", "content": RESUME_PARSER_SYSTEM_PROMPT},
            {"role": "user", "content": f"Please parse this resume text:\n\n{raw_text}"}
        ]

        raw_response = groq_client.generate_chat_completion(
            messages=messages,
            response_format={"type": "json_object"}
        )

        try:
            parsed_data = json.loads(raw_response)
            validated_response = ResumeParseResponse(**parsed_data)
            response_dict = validated_response.model_dump()

            # Cache the response for 7 days in Redis
            redis_client.set(cache_key, json.dumps(response_dict), expire_seconds=604800)
            
            return response_dict
        except Exception as e:
            logger.error(f"Failed to map AI response to structured schema: {str(e)}. Raw: {raw_response}")
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"LLM parsing did not match expected structured layout: {str(e)}"
            )

resume_service = ResumeService()
