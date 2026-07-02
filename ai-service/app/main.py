from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.middleware.logging_middleware import LoggingMiddleware
from app.api.router import api_router
from app.exceptions.handlers import register_exception_handlers
from app.clients.database import initialize_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize MongoDB connection check on startup
    initialize_database()
    yield



app = FastAPI(
    title=settings.APP_NAME,
    description="VMS Enterprise AI Services Microservice",
    version="1.0.0",
    debug=settings.DEBUG,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# Register custom global exception handlers
register_exception_handlers(app)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(LoggingMiddleware)

# Register API V1 routes
app.include_router(api_router)

@app.get("/health", tags=["health"])
def health_check():
    return {"status": "healthy", "service": settings.APP_NAME}
