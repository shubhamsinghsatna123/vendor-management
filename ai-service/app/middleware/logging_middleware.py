import time
import logging
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger("vms-ai-service")
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        logger.info(f"Incoming Request: {request.method} {request.url.path} - Client IP: {request.client.host if request.client else 'unknown'}")
        
        try:
            response = await call_next(request)
            process_time = time.time() - start_time
            logger.info(f"Outgoing Response: {request.method} {request.url.path} - Status: {response.status_code} - Duration: {process_time:.4f}s")
            return response
        except Exception as e:
            process_time = time.time() - start_time
            logger.error(f"Request Exception: {request.method} {request.url.path} - Error: {str(e)} - Duration: {process_time:.4f}s", exc_info=True)
            raise e
