"""
Authentication routes for user signup, login, and profile retrieval.
Enhanced with consistent response formatting.
"""

from fastapi import APIRouter, Depends, status
from models.user_model import UserCreate, UserLogin
from services.auth_service import create_user, authenticate_user
from utils.jwt_handler import create_access_token, get_current_user
from utils.responses import APIResponse, format_user_response
from logger import setup_logger

logger = setup_logger(__name__)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(user: UserCreate):
    """
    Register a new user.
    
    Args:
        user: User creation data
    
    Returns:
        Success response with user info (without password)
    """
    logger.info(f"Signup request for email: {user.email}")
    new_user = await create_user(user)
    
    return APIResponse.created(
        data=format_user_response(new_user),
        message="User created successfully",
        resource_id=str(new_user.get("_id"))
    )


@router.post("/login", status_code=status.HTTP_200_OK)
async def login(user: UserLogin):
    """
    Authenticate user and return JWT token.
    
    Args:
        user: User login credentials
    
    Returns:
        Access token and user information
    """
    logger.info(f"Login request for email: {user.email}")
    auth_user = await authenticate_user(user.email, user.password)
    
    token = create_access_token({"sub": auth_user["email"]})
    
    return APIResponse.success(
        data={
            "access_token": token,
            "token_type": "bearer",
            "user": format_user_response(auth_user)
        },
        message="Login successful"
    )


@router.get("/me", status_code=status.HTTP_200_OK)
async def get_me(current_user: dict = Depends(get_current_user)):
    """
    Get current authenticated user information.
    
    Args:
        current_user: Current user from JWT token
    
    Returns:
        Current user information
    """
    return APIResponse.success(
        data={
            "email": current_user.get("sub"),
            "exp": current_user.get("exp")
        },
        message="User authenticated successfully"
    )

