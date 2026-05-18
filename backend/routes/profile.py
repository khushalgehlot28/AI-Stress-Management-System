"""
User profile routes for profile management.
Enhanced with consistent response formatting.
"""

from datetime import datetime
from fastapi import APIRouter, Depends, status
from database.mongodb import db
from models.profile_model import ProfileCreate, ProfileResponse
from utils.jwt_handler import get_current_user
from utils.responses import APIResponse, format_profile_response
from utils.sanitization import sanitize_string
from exceptions import ProfileNotFoundException, ProfileAlreadyExistsException, DatabaseException
from logger import setup_logger

logger = setup_logger(__name__)

router = APIRouter(prefix="/profile", tags=["Profile"])


@router.post("/create", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_profile(
    profile: ProfileCreate,
    current_user: dict = Depends(get_current_user)
):
    """
    Create a new user profile.
    
    Args:
        profile: Profile creation data
        current_user: Current authenticated user
    
    Returns:
        Success response with profile ID
    """
    try:
        email = current_user.get("sub")
        logger.info(f"Creating profile for user: {email}")
        
        # Check if profile already exists
        existing = await db.profiles.find_one({"user_email": email})
        if existing:
            logger.warning(f"Profile already exists for user: {email}")
            raise ProfileAlreadyExistsException()
        
        # Create profile document
        profile_doc = {
            "user_email": email,
            "age": profile.age,
            "gender": profile.gender.value,
            "occupation": sanitize_string(profile.occupation) if profile.occupation else None,
            "stress_score": 0,
            "stress_level": "Low Stress",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "analysis_history": []
        }
        
        result = await db.profiles.insert_one(profile_doc)
        logger.info(f"Profile created for user: {email} with ID: {result.inserted_id}")
        
        return APIResponse.created(
            data={"profile_id": str(result.inserted_id)},
            message="Profile created successfully",
            resource_id=str(result.inserted_id)
        )
    
    except ProfileAlreadyExistsException:
        raise
    except Exception as e:
        logger.error(f"Failed to create profile: {str(e)}")
        raise DatabaseException("Failed to create profile")


@router.get("/me", response_model=dict, status_code=status.HTTP_200_OK)
async def get_profile(current_user: dict = Depends(get_current_user)):
    """
    Get current user's profile.
    
    Args:
        current_user: Current authenticated user
    
    Returns:
        User profile data
    """
    try:
        email = current_user.get("sub")
        logger.info(f"Fetching profile for user: {email}")
        
        profile = await db.profiles.find_one({"user_email": email})
        
        if not profile:
            logger.warning(f"Profile not found for user: {email}")
            raise ProfileNotFoundException()
        
        logger.info(f"Profile fetched successfully for user: {email}")
        return APIResponse.success(
            data=format_profile_response(profile),
            message="Profile retrieved successfully"
        )
    
    except ProfileNotFoundException:
        raise
    except Exception as e:
        logger.error(f"Failed to fetch profile: {str(e)}")
        raise DatabaseException("Failed to fetch profile")


@router.put("/me", response_model=dict, status_code=status.HTTP_200_OK)
async def update_profile(
    profile: ProfileCreate,
    current_user: dict = Depends(get_current_user)
):
    """
    Update current user's profile.
    
    Args:
        profile: Updated profile data
        current_user: Current authenticated user
    
    Returns:
        Updated profile data
    """
    try:
        email = current_user.get("sub")
        logger.info(f"Updating profile for user: {email}")
        
        result = await db.profiles.update_one(
            {"user_email": email},
            {
                "$set": {
                    "age": profile.age,
                    "gender": profile.gender.value,
                    "occupation": sanitize_string(profile.occupation) if profile.occupation else None,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        if result.matched_count == 0:
            logger.warning(f"Profile not found for user: {email}")
            raise ProfileNotFoundException()
        
        logger.info(f"Profile updated for user: {email}")
        
        # Fetch and return updated profile
        updated_profile = await db.profiles.find_one({"user_email": email})
        
        return APIResponse.updated(
            data=format_profile_response(updated_profile),
            message="Profile updated successfully"
        )
    
    except ProfileNotFoundException:
        raise
    except Exception as e:
        logger.error(f"Failed to update profile: {str(e)}")
        raise DatabaseException("Failed to update profile")
        raise
    except Exception as e:
        logger.error(f"Failed to update profile: {str(e)}")
        raise DatabaseException("Failed to update profile")

