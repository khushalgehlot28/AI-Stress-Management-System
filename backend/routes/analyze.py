"""
Stress analysis routes for analyzing user stress levels.
"""

from datetime import datetime
from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, Field
from utils.jwt_handler import get_current_user
from database.mongodb import db
from models.profile_model import StressLevelEnum
from exceptions import ValidationException, DatabaseException, ProfileNotFoundException
from logger import setup_logger

logger = setup_logger(__name__)

router = APIRouter(prefix="/analyze", tags=["Stress Analysis"])


class StressAnalysisRequest(BaseModel):
    """Stress analysis request model."""
    score: int = Field(..., ge=0, le=10, description="Stress score from 0 to 10")
    notes: str = Field(default="", max_length=500, description="Optional notes about stress")


class StressAnalysisResponse(BaseModel):
    """Stress analysis response model with ISO formatted timestamp."""
    stress_level: StressLevelEnum
    score: int
    recommendations: list[str]
    timestamp: str


def get_stress_level(score: int) -> StressLevelEnum:
    """Determine stress level based on score."""
    if score < 3:
        return StressLevelEnum.LOW
    elif score < 7:
        return StressLevelEnum.MODERATE
    else:
        return StressLevelEnum.HIGH


def get_recommendations(score: int) -> list[str]:
    """Get recommendations based on stress level."""
    if score < 3:
        return [
            "Maintain current healthy lifestyle",
            "Continue regular exercise",
            "Keep up with meditation or mindfulness"
        ]
    elif score < 7:
        return [
            "Consider increasing physical activity",
            "Practice deep breathing exercises",
            "Try yoga or meditation",
            "Ensure adequate sleep",
            "Maintain social connections"
        ]
    else:
        return [
            "Seek professional counseling support",
            "Implement daily stress management techniques",
            "Increase physical exercise",
            "Consider lifestyle changes",
            "Reach out to mental health resources"
        ]


@router.post("/", response_model=StressAnalysisResponse, status_code=status.HTTP_200_OK)
async def analyze_stress(
    data: StressAnalysisRequest,
    user=Depends(get_current_user)
):
    """
    Analyze user stress level and provide recommendations.
    
    Args:
        data: Stress analysis data
        user: Current authenticated user
    
    Returns:
        Stress analysis result with recommendations
    """
    try:
        email = user.get("sub")
        logger.info(f"Analyzing stress for user: {email}")
        
        stress_level = get_stress_level(data.score)
        recommendations = get_recommendations(data.score)
        
        # Update user profile with new stress score
        result = await db.profiles.update_one(
            {"user_email": email},
            {
                "$set": {
                    "stress_score": data.score,
                    "stress_level": stress_level.value,
                    "last_analysis": datetime.utcnow(),
                    "updated_at": datetime.utcnow()
                },
                "$push": {
                    "analysis_history": {
                        "score": data.score,
                        "level": stress_level.value,
                        "notes": data.notes,
                        "timestamp": datetime.utcnow()
                    }
                }
            }
        )
        
        if result.matched_count == 0:
            logger.warning(f"Profile not found for user: {email}")
            raise ProfileNotFoundException()
        
        logger.info(f"Stress analyzed for user {email}: Level = {stress_level.value}, Score = {data.score}")
        
        analysis_response = StressAnalysisResponse(
            stress_level=stress_level,
            score=data.score,
            recommendations=recommendations,
            timestamp=datetime.utcnow().isoformat()
        )
        
        return analysis_response
    
    except ProfileNotFoundException:
        raise
    except Exception as e:
        logger.error(f"Error analyzing stress: {str(e)}")
        raise DatabaseException("Failed to analyze stress")

