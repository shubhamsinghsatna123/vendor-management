import logging
import openai
from app.config.settings import settings

logger = logging.getLogger("vms-ai-service.llm-client")


class LLMClient:
    """
    Unified LLM client with automatic fallback.
    Primary:  Groq   (ultra-fast open-source model inference)
    Fallback: Gemini  (Google's Gemini via OpenAI-compatible endpoint)

    Both providers expose OpenAI-compatible APIs, so we use the same
    openai.OpenAI SDK for both — just different base_url + api_key.
    """

    def __init__(self):
        # Primary: Groq
        self.primary_client = openai.OpenAI(
            api_key=settings.GROQ_API_KEY,
            base_url=settings.GROQ_BASE_URL
        )
        self.primary_model = settings.GROQ_DEFAULT_MODEL

        # Fallback: Gemini
        self.fallback_client = openai.OpenAI(
            api_key=settings.GEMINI_API_KEY,
            base_url=settings.GEMINI_BASE_URL
        )
        self.fallback_model = settings.GEMINI_DEFAULT_MODEL

        logger.info(
            f"LLMClient initialized — Primary: Groq ({self.primary_model}) | "
            f"Fallback: Gemini ({self.fallback_model})"
        )

    def _call(self, client, model: str, messages: list,
              temperature: float, max_tokens: int | None,
              response_format: dict | None) -> str:
        """Low-level call to any OpenAI-compatible provider."""
        kwargs = {
            "model": model,
            "messages": messages,
            "temperature": temperature,
        }
        if max_tokens:
            kwargs["max_tokens"] = max_tokens
        if response_format:
            kwargs["response_format"] = response_format

        response = client.chat.completions.create(**kwargs)
        return response.choices[0].message.content

    def generate_chat_completion(
        self,
        messages: list,
        model: str | None = None,
        temperature: float = 0.2,
        max_tokens: int | None = None,
        response_format: dict | None = None
    ) -> str:
        # --- Try Primary (Groq) ---
        selected_model = model or self.primary_model
        try:
            logger.info(f"Calling PRIMARY provider (Groq) with model: {selected_model}")
            result = self._call(
                self.primary_client, selected_model,
                messages, temperature, max_tokens, response_format
            )
            logger.info("PRIMARY provider (Groq) responded successfully.")
            return result
        except Exception as primary_err:
            logger.warning(
                f"PRIMARY provider (Groq) failed: {str(primary_err)}. "
                f"Falling back to Gemini..."
            )

        # --- Fallback (Gemini) ---
        try:
            logger.info(f"Calling FALLBACK provider (Gemini) with model: {self.fallback_model}")
            result = self._call(
                self.fallback_client, self.fallback_model,
                messages, temperature, max_tokens, response_format
            )
            logger.info("FALLBACK provider (Gemini) responded successfully.")
            return result
        except Exception as fallback_err:
            logger.error(f"FALLBACK provider (Gemini) also failed: {str(fallback_err)}")
            raise RuntimeError(
                f"All LLM providers failed. "
                f"Groq error: {str(primary_err)} | "
                f"Gemini error: {str(fallback_err)}"
            )


# Singleton — imported across all services
groq_client = LLMClient()
