from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

# Routers
from routes.auth import router as auth_router
from routes.profile import router as profile_router
from routes.analyze import router as analyze_router
from routes.dashboard import router as dashboard_router
from routes.realtime import router as realtime_router
from routes.reports import router as reports_router

# Core
from database.mongodb import db
from database.indexes import create_indexes
from config import get_settings
from logger import setup_logger

# Exceptions
from exceptions import *

logger = setup_logger(__name__)
settings = get_settings()

# ✅ CREATE APP FIRST
app = FastAPI(
    title="AI Stress Management API",
    description="Backend API for AI-powered stress management system",
    version="1.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)

# ================= MIDDLEWARE =================

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate limiter
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter


# ================= STARTUP =================

@app.on_event("startup")
async def startup_event():
    logger.info("🚀 Application startup initiated")

    logger.info("🔧 Creating DB indexes...")
    success = await create_indexes(db)

    if success:
        logger.info("✅ DB indexes ready")
    else:
        logger.warning("⚠️ Index creation partially failed")

    logger.info(f"Debug mode: {settings.debug}")
    logger.info(f"Environment: {settings.environment}")


# ================= ROUTERS =================

app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(analyze_router)
app.include_router(dashboard_router)
app.include_router(realtime_router)
app.include_router(reports_router)   # ✅ FIXED POSITION


# ================= BASIC ROUTES =================

@app.get("/")
async def root():
    return {
        "message": "AI Stress Management API",
        "status": "active",
        "docs": "/api/docs"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "version": "1.0.0"
    }


# ================= EXCEPTION HANDLERS =================

@app.exception_handler(ValidationException)
async def validation_exception_handler(request: Request, exc: ValidationException):
    logger.warning(f"Validation error: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "message": exc.detail, "type": "validation_error"}
    )


@app.exception_handler(DatabaseException)
async def database_exception_handler(request: Request, exc: DatabaseException):
    logger.error(f"Database error: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "message": exc.detail, "type": "database_error"}
    )


@app.exception_handler(InvalidCredentialsException)
async def invalid_credentials_handler(request: Request, exc: InvalidCredentialsException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "message": exc.detail}
    )


@app.exception_handler(ProfileNotFoundException)
async def profile_not_found_handler(request: Request, exc: ProfileNotFoundException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "message": exc.detail}
    )


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"success": False, "message": "Too many requests"}
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"success": False, "message": "Internal server error"}
    )


# ================= SHUTDOWN =================

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("🛑 Application shutdown")