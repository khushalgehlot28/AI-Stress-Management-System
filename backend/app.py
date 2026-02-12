"""
Main application module for AI Stress Management System.
Initializes FastAPI app with middleware, CORS, and error handling.
"""

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from routes.auth import router as auth_router
from routes.profile import router as profile_router
from routes.analyze import router as analyze_router
from routes.dashboard import router as dashboard_router
from config import get_settings
from logger import setup_logger
from exceptions import (
    ValidationException,
    DatabaseException,
    UserAlreadyExistsException,
    InvalidCredentialsException,
    InvalidTokenException,
    ProfileNotFoundException,
    ProfileAlreadyExistsException
)

logger = setup_logger(__name__)
settings = get_settings()

# Initialize FastAPI app with metadata
app = FastAPI(
    title="AI Stress Management API",
    description="Backend API for AI-powered stress management system",
    version="1.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate Limiter
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter


# Include routers
app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(analyze_router)
app.include_router(dashboard_router)


# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint to verify API is running."""
    return {
        "status": "healthy",
        "message": "Backend API is running",
        "version": "1.0.0"
    }


# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "message": "AI Stress Management API",
        "status": "active",
        "endpoints": {
            "docs": "/api/docs",
            "health": "/health",
            "auth": "/auth"
        }
    }


# Custom exception handlers
@app.exception_handler(ValidationException)
async def validation_exception_handler(request: Request, exc: ValidationException):
    """Handle validation exceptions."""
    logger.warning(f"Validation error: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "type": "validation_error"}
    )


@app.exception_handler(DatabaseException)
async def database_exception_handler(request: Request, exc: DatabaseException):
    """Handle database exceptions."""
    logger.error(f"Database error: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "type": "database_error"}
    )


@app.exception_handler(UserAlreadyExistsException)
async def user_exists_exception_handler(request: Request, exc: UserAlreadyExistsException):
    """Handle user already exists exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "type": "user_exists_error"}
    )


@app.exception_handler(InvalidCredentialsException)
async def invalid_credentials_exception_handler(request: Request, exc: InvalidCredentialsException):
    """Handle invalid credentials exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "type": "auth_error"}
    )


@app.exception_handler(InvalidTokenException)
async def invalid_token_exception_handler(request: Request, exc: InvalidTokenException):
    """Handle invalid token exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "type": "token_error"}
    )


@app.exception_handler(ProfileNotFoundException)
async def profile_not_found_exception_handler(request: Request, exc: ProfileNotFoundException):
    """Handle profile not found exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "type": "not_found_error"}
    )


@app.exception_handler(ProfileAlreadyExistsException)
async def profile_exists_exception_handler(request: Request, exc: ProfileAlreadyExistsException):
    """Handle profile already exists exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "type": "profile_exists_error"}
    )


@app.exception_handler(RateLimitExceeded)
async def rate_limit_exception_handler(request: Request, exc: RateLimitExceeded):
    """Handle rate limit exceeded exceptions."""
    logger.warning(f"Rate limit exceeded for {get_remote_address()}")
    return JSONResponse(
        status_code=429,
        content={"detail": "Too many requests", "type": "rate_limit_error"}
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle generic HTTP exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail}
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle all unhandled exceptions."""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "type": "server_error"}
    )


# Startup event
@app.on_event("startup")
async def startup_event():
    """Perform startup tasks."""
    logger.info("Application startup initiated")
    logger.info(f"Debug mode: {settings.debug}")
    logger.info(f"Log level: {settings.log_level}")
    logger.info("All routers loaded successfully")


# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    """Perform shutdown tasks."""
    logger.info("Application shutdown initiated")

