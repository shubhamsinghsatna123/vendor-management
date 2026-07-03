import json
import os
import logging
from app.prompts.resume_parser_prompt import RESUME_PARSER_SYSTEM_PROMPT
from app.prompts.job_description_prompt import JOB_DESCRIPTION_SYSTEM_PROMPT

logger = logging.getLogger("vms-ai-service.prompt-loader")

class PromptLoader:

    @staticmethod
    def get_prompts_file_path() -> str:
        # Check environment or fallback to app/config/prompts.json
        return os.getenv("PROMPTS_FILE_PATH", os.path.join("app", "config", "prompts.json"))

    @classmethod
    def load_prompt(cls, prompt_key: str) -> str:
        file_path = cls.get_prompts_file_path()
        if os.path.exists(file_path):
            try:
                with open(file_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if prompt_key in data:
                        logger.info(f"Successfully loaded prompt '{prompt_key}' from: {file_path}")
                        return data[prompt_key]
            except Exception as e:
                logger.error(f"Failed to load prompts from file: {str(e)}. Using standard fallbacks.")

        # Static Python Fallbacks
        if prompt_key == "resume_parser":
            return RESUME_PARSER_SYSTEM_PROMPT
        elif prompt_key == "job_description":
            return JOB_DESCRIPTION_SYSTEM_PROMPT

        raise ValueError(f"Requested prompt key '{prompt_key}' is not defined.")
