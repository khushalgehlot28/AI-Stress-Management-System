"""
Dashboard routes for retrieving user dashboard data.
"""

from fastapi import APIRouter, Depends, status
from utils.jwt_handler import get_current_user
from database.mongodb import db
from exceptions import ProfileNotFoundException, DatabaseException
from logger import setup_logger

logger = setup_logger(__name__)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/", status_code=status.HTTP_200_OK)
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    """
    Get user dashboard data with profile and stress statistics.
    
    Args:
        current_user: Current authenticated user
    
    Returns:
        Dashboard data including profile and statistics
    """
    try:
        email = current_user.get("sub")
        logger.info(f"Fetching dashboard for user: {email}")
        
        # Fetch user profile
        profile = await db.profiles.find_one({"user_email": email})
        
        if not profile:
            logger.warning(f"Profile not found for user: {email}")
            raise ProfileNotFoundException()
        
        # Prepare dashboard data
        analysis_history = profile.get("analysis_history", [])
        
        dashboard_data = {
            "message": "Dashboard data fetched successfully",
            "user": {
                "email": email,
                "age": profile.get("age"),
                "gender": profile.get("gender"),
                "stress_score": profile.get("stress_score", 0),
                "created_at": profile.get("created_at").isoformat() if profile.get("created_at") else None
            },
            "statistics": {
                "total_analyses": len(analysis_history),
                "current_stress_level": get_stress_level(profile.get("stress_score", 0)),
                "last_analysis": analysis_history[-1]["timestamp"].isoformat() if analysis_history else None,
                "average_stress": calculate_average_stress(analysis_history) if analysis_history else 0
            }
        }
        
        logger.info(f"Dashboard fetched successfully for user: {email}")
        return dashboard_data
    
    except ProfileNotFoundException:
        raise
    except Exception as e:
        logger.error(f"Failed to fetch dashboard: {str(e)}")
        raise DatabaseException("Failed to fetch dashboard")


def get_stress_level(score: int) -> str:
    """Determine stress level based on score."""
    if score < 3:
        return "Low Stress"
    elif score < 7:
        return "Moderate Stress"
    else:
        return "High Stress"


def calculate_average_stress(analysis_history: list) -> float:
    """Calculate average stress from analysis history."""
    if not analysis_history:
        return 0
    
    total = sum(item.get("score", 0) for item in analysis_history)
    return round(total / len(analysis_history), 2)

