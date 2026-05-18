from datetime import datetime
from fastapi import APIRouter, Depends, status
from utils.jwt_handler import get_current_user
from database.mongodb import db
from models.profile_model import StressLevelEnum
from utils.responses import APIResponse
from exceptions import DatabaseException
from logger import setup_logger

logger = setup_logger(__name__)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/", status_code=status.HTTP_200_OK)
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    """
    Get user dashboard data with profile and stress statistics.
    Auto-creates profile if not found.
    """
    try:
        email = current_user.get("sub")
        logger.info(f"Fetching dashboard for user: {email}")

        # ✅ Fetch profile
        profile = await db.profiles.find_one({"user_email": email})

        # 🔥 Auto-create profile if not exists
        if not profile:
            logger.warning(f"Profile not found, creating new profile for: {email}")

            profile = {
                "user_email": email,
                "name": email.split("@")[0],
                "age": None,
                "gender": "Not specified",
                "occupation": None,
                "stress_score": 5,
                "analysis_history": [],
                "created_at": datetime.utcnow(),
            }

            await db.profiles.insert_one(profile)

        # ✅ Safe extraction
        analysis_history = profile.get("analysis_history", [])
        stress_score = int(profile.get("stress_score", 0))

        stress_level = get_stress_level(stress_score)

        # 🔥 Safe last analysis
        last_analysis = None
        if analysis_history:
            last_item = analysis_history[-1]
            timestamp = last_item.get("timestamp")
            if timestamp:
                last_analysis = timestamp.isoformat()

        # ✅ Clean response structure
        dashboard_data = {
            "user": {
                "name": profile.get("name") or email.split("@")[0],
                "email": email,
                "age": profile.get("age"),
                "gender": profile.get("gender"),
                "occupation": profile.get("occupation"),
                "stress_score": stress_score,
                "stress_level": stress_level.value,
                "created_at": (
                    profile.get("created_at").isoformat()
                    if profile.get("created_at")
                    else None
                ),
            },
            "statistics": {
                "total_analyses": len(analysis_history),
                "current_stress_level": stress_level.value,
                "last_analysis": last_analysis,
                "average_stress": calculate_average_stress(analysis_history),
            },
        }

        logger.info(f"Dashboard fetched successfully for user: {email}")

        return APIResponse.success(
            data=dashboard_data,
            message="Dashboard data retrieved successfully"
        )

    except Exception as e:
        logger.error(f"Failed to fetch dashboard: {str(e)}", exc_info=True)
        raise DatabaseException("Failed to fetch dashboard")


# ================= UTIL FUNCTIONS =================

def get_stress_level(score: int) -> StressLevelEnum:
    """Determine stress level based on score."""
    if score < 3:
        return StressLevelEnum.LOW
    elif score < 7:
        return StressLevelEnum.MODERATE
    return StressLevelEnum.HIGH


def calculate_average_stress(analysis_history: list) -> float:
    """Calculate average stress safely."""
    if not analysis_history:
        return 0.0

    total = sum(item.get("score", 0) for item in analysis_history)
    return round(total / len(analysis_history), 2)