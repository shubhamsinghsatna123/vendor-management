from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    APP_NAME: str = "vms-ai-service"
    APP_ENV: str = "development"
    DEBUG: bool = True
    PORT: int = 8084
    HOST: str = "0.0.0.0"

    # Database Settings
    DATABASE_URL: str = "mysql+pymysql://root:root@localhost:3306/vms_ai_db"

    # Cache & Queue Settings
    REDIS_URL: str = "redis://localhost:6379/0"

    # Groq LLM Settings (Primary - OpenAI-compatible API)
    GROQ_API_KEY: str = "placeholder-key"
    GROQ_DEFAULT_MODEL: str = "llama-3.3-70b-versatile"
    GROQ_BASE_URL: str = "https://api.groq.com/openai/v1"

    # Gemini LLM Settings (Fallback - OpenAI-compatible API)
    GEMINI_API_KEY: str = "placeholder-key"
    GEMINI_DEFAULT_MODEL: str = "gemini-2.0-flash"
    GEMINI_BASE_URL: str = "https://generativelanguage.googleapis.com/v1beta/openai/"

    # MongoDB Settings
    MONGO_USERNAME: str = "admin"
    MONGO_PASSWORD: str = "aippoint"
    MONGO_PASSWORD_PLAIN: str = "aippoint"
    MONGO_URI: str = "mongodb://admin:aippoint@localhost:27017/vms_ai_db?authSource=admin"
    MONGO_DB_NAME: str = "vms_ai_db"


    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

