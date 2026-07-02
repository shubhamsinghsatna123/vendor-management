from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
import openai

def register_exception_handlers(app: FastAPI):
    @app.exception_handler(openai.RateLimitError)
    async def openai_rate_limit_handler(request: Request, exc: openai.RateLimitError):
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={
                "detail": "OpenAI API quota exceeded. Please check your OpenAI billing plan and quota details."
            }
        )

    @app.exception_handler(openai.AuthenticationError)
    async def openai_auth_handler(request: Request, exc: openai.AuthenticationError):
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "detail": "OpenAI API authentication failed. The configured API key is invalid."
            }
        )

    @app.exception_handler(openai.OpenAIError)
    async def openai_general_handler(request: Request, exc: openai.OpenAIError):
        return JSONResponse(
            status_code=status.HTTP_502_BAD_GATEWAY,
            content={
                "detail": f"OpenAI Service error: {str(exc)}"
            }
        )

    @app.exception_handler(RuntimeError)
    async def runtime_error_handler(request: Request, exc: RuntimeError):
        exc_str = str(exc)
        if "insufficient_quota" in exc_str or "rate_limit" in exc_str or "quota" in exc_str:
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={
                    "detail": "OpenAI API quota exceeded. Please check your OpenAI billing plan and quota details."
                }
            )
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "detail": exc_str
            }
        )
