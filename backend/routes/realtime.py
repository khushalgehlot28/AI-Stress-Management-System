"""
Real-time stress analysis API routes.
Provides endpoints for starting/stopping analysis and retrieving results.
"""

from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any
import asyncio
import threading
from datetime import datetime, timedelta
import json

from utils.jwt_handler import get_current_user
from realtime.stress_analyzer import RealTimeStressAnalyzer, StressAnalysisResult
from database.mongodb import db
from utils.responses import APIResponse
from exceptions import DatabaseException
from logger import setup_logger

logger = setup_logger(__name__)

router = APIRouter(prefix="/realtime", tags=["Real-time Analysis"])

# Global analyzer instances (in production, use Redis or similar)
active_analyzers: Dict[str, RealTimeStressAnalyzer] = {}

class StartAnalysisRequest(BaseModel):
    """Request to start real-time analysis."""
    enable_video: bool = Field(default=True, description="Enable video analysis")
    enable_audio: bool = Field(default=True, description="Enable audio analysis")
    enable_behavioral: bool = Field(default=True, description="Enable behavioral analysis")

class AnalysisStatus(BaseModel):
    """Analysis status response."""
    is_running: bool
    start_time: Optional[datetime]
    total_analyses: int
    latest_result: Optional[Dict[str, Any]]

class StressTrends(BaseModel):
    """Stress trends response."""
    total_analyses: int
    average_stress: float
    peak_stress_periods: List[Dict[str, Any]]
    confidence_trend: float
    hourly_trends: Dict[str, float]

class VideoFrameData(BaseModel):
    """Video frame data for analysis."""
    frame_data: str  # Base64 encoded image
    timestamp: Optional[datetime]

class AudioChunkData(BaseModel):
    """Audio chunk data for analysis."""
    audio_data: List[float]
    sample_rate: int = Field(default=16000, description="Audio sample rate")
    timestamp: Optional[datetime]

class BehavioralEvent(BaseModel):
    """Behavioral event data."""
    event_type: str = Field(..., description="Type of event (typing, mouse, window_switch)")
    count: Optional[int] = Field(default=1, description="Event count")
    movement: Optional[float] = Field(default=1.0, description="Movement intensity")
    timestamp: Optional[datetime]

@router.post("/start", status_code=status.HTTP_200_OK)
async def start_realtime_analysis(
    request: StartAnalysisRequest,
    current_user: dict = Depends(get_current_user)
):
    """
    Start real-time stress analysis for the current user.

    Args:
        request: Analysis configuration
        current_user: Current authenticated user

    Returns:
        Success message
    """
    try:
        user_id = current_user.get("sub")

        # Stop existing analyzer if running
        if user_id in active_analyzers:
            active_analyzers[user_id].stop_analysis()

        # Create new analyzer
        analyzer = RealTimeStressAnalyzer(user_id)
        active_analyzers[user_id] = analyzer

        # Start analysis
        analyzer.start_analysis()

        logger.info(f"Started real-time analysis for user: {user_id}")

        return APIResponse.success(
            data={"message": "Real-time analysis started successfully"},
            message="Analysis started"
        )

    except Exception as e:
        logger.error(f"Failed to start analysis: {str(e)}")
        raise DatabaseException("Failed to start real-time analysis")

@router.post("/stop", status_code=status.HTTP_200_OK)
async def stop_realtime_analysis(current_user: dict = Depends(get_current_user)):
    """
    Stop real-time stress analysis for the current user.

    Args:
        current_user: Current authenticated user

    Returns:
        Success message
    """
    try:
        user_id = current_user.get("sub")

        if user_id in active_analyzers:
            active_analyzers[user_id].stop_analysis()
            del active_analyzers[user_id]

        logger.info(f"Stopped real-time analysis for user: {user_id}")

        return APIResponse.success(
            data={"message": "Real-time analysis stopped successfully"},
            message="Analysis stopped"
        )

    except Exception as e:
        logger.error(f"Failed to stop analysis: {str(e)}")
        raise DatabaseException("Failed to stop real-time analysis")

@router.get("/status", status_code=status.HTTP_200_OK)
async def get_analysis_status(current_user: dict = Depends(get_current_user)):
    """
    Get current analysis status for the user.

    Args:
        current_user: Current authenticated user

    Returns:
        Analysis status
    """
    try:
        user_id = current_user.get("sub")

        if user_id not in active_analyzers:
            return APIResponse.success(
                data={
                    "is_running": False,
                    "start_time": None,
                    "total_analyses": 0,
                    "latest_result": None
                },
                message="Analysis status retrieved"
            )

        analyzer = active_analyzers[user_id]
        latest_result = analyzer.get_latest_result()

        status_data = {
            "is_running": analyzer.is_running,
            "start_time": datetime.now(),  # Simplified - should track actual start time
            "total_analyses": len(analyzer.analysis_results),
            "latest_result": {
                "stress_level": latest_result.stress_level,
                "confidence_score": latest_result.confidence_score,
                "timestamp": latest_result.timestamp.isoformat(),
                "recommendations": latest_result.recommendations
            } if latest_result else None
        }

        return APIResponse.success(
            data=status_data,
            message="Analysis status retrieved"
        )

    except Exception as e:
        logger.error(f"Failed to get analysis status: {str(e)}")
        raise DatabaseException("Failed to get analysis status")

@router.get("/results", status_code=status.HTTP_200_OK)
async def get_recent_results(
    minutes: int = 5,
    current_user: dict = Depends(get_current_user)
):
    """
    Get recent analysis results.

    Args:
        minutes: Time window in minutes
        current_user: Current authenticated user

    Returns:
        Recent analysis results
    """
    try:
        user_id = current_user.get("sub")

        if user_id not in active_analyzers:
            return APIResponse.success(
                data=[],
                message="No active analysis session"
            )

        analyzer = active_analyzers[user_id]
        results = analyzer.get_recent_results(minutes)

        # Convert to serializable format
        serialized_results = []
        for result in results:
            serialized_results.append({
                "stress_level": result.stress_level,
                "confidence_score": result.confidence_score,
                "features": result.features,
                "timestamp": result.timestamp.isoformat(),
                "recommendations": result.recommendations
            })

        return APIResponse.success(
            data=serialized_results,
            message=f"Retrieved {len(serialized_results)} results from last {minutes} minutes"
        )

    except Exception as e:
        logger.error(f"Failed to get recent results: {str(e)}")
        raise DatabaseException("Failed to get recent results")

@router.get("/trends", status_code=status.HTTP_200_OK)
async def get_stress_trends(
    hours: int = 24,
    current_user: dict = Depends(get_current_user)
):
    """
    Get stress trends over time.

    Args:
        hours: Time window in hours
        current_user: Current authenticated user

    Returns:
        Stress trends data
    """
    try:
        user_id = current_user.get("sub")

        if user_id not in active_analyzers:
            return APIResponse.success(
                data={
                    "total_analyses": 0,
                    "average_stress": 0,
                    "peak_stress_periods": [],
                    "confidence_trend": 0,
                    "hourly_trends": {}
                },
                message="No active analysis session"
            )

        analyzer = active_analyzers[user_id]
        trends = analyzer.get_stress_trends(hours)

        return APIResponse.success(
            data=trends,
            message=f"Retrieved stress trends for last {hours} hours"
        )

    except Exception as e:
        logger.error(f"Failed to get stress trends: {str(e)}")
        raise DatabaseException("Failed to get stress trends")

@router.post("/video", status_code=status.HTTP_200_OK)
async def process_video_frame(
    frame_data: VideoFrameData,
    current_user: dict = Depends(get_current_user)
):
    """
    Process a video frame for real-time analysis.

    Args:
        frame_data: Base64 encoded video frame
        current_user: Current authenticated user

    Returns:
        Processing confirmation
    """
    try:
        user_id = current_user.get("sub")

        if user_id not in active_analyzers:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No active analysis session"
            )

        # Note: In a real implementation, you'd decode the base64 frame
        # and process it. For now, we'll just acknowledge receipt.
        # The actual frame processing would happen in the frontend
        # using the WebRTC/MediaStream API and send processed features.

        analyzer = active_analyzers[user_id]

        # Placeholder - in real implementation, decode and process frame
        # analyzer.add_video_frame(decoded_frame)

        return APIResponse.success(
            data={"processed": True},
            message="Video frame processed"
        )

    except Exception as e:
        logger.error(f"Failed to process video frame: {str(e)}")
        raise DatabaseException("Failed to process video frame")

@router.post("/audio", status_code=status.HTTP_200_OK)
async def process_audio_chunk(
    audio_data: AudioChunkData,
    current_user: dict = Depends(get_current_user)
):
    """
    Process an audio chunk for real-time analysis.

    Args:
        audio_data: Audio chunk data
        current_user: Current authenticated user

    Returns:
        Processing confirmation
    """
    try:
        user_id = current_user.get("sub")

        if user_id not in active_analyzers:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No active analysis session"
            )

        analyzer = active_analyzers[user_id]

        # Convert to numpy array
        import numpy as np
        audio_chunk = np.array(audio_data.audio_data, dtype=np.float32)

        analyzer.add_audio_chunk(audio_chunk)

        return APIResponse.success(
            data={"processed": True},
            message="Audio chunk processed"
        )

    except Exception as e:
        logger.error(f"Failed to process audio chunk: {str(e)}")
        raise DatabaseException("Failed to process audio chunk")

@router.post("/behavioral", status_code=status.HTTP_200_OK)
async def record_behavioral_event(
    event: BehavioralEvent,
    current_user: dict = Depends(get_current_user)
):
    """
    Record a behavioral event for analysis.

    Args:
        event: Behavioral event data
        current_user: Current authenticated user

    Returns:
        Recording confirmation
    """
    try:
        user_id = current_user.get("sub")

        if user_id not in active_analyzers:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No active analysis session"
            )

        analyzer = active_analyzers[user_id]

        analyzer.record_behavioral_event(
            event.event_type,
            count=event.count,
            movement=event.movement
        )

        return APIResponse.success(
            data={"recorded": True},
            message="Behavioral event recorded"
        )

    except Exception as e:
        logger.error(f"Failed to record behavioral event: {str(e)}")
        raise DatabaseException("Failed to record behavioral event")

@router.post("/save-session", status_code=status.HTTP_200_OK)
async def save_analysis_session(
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user)
):
    """
    Save current analysis session data to database.

    Args:
        current_user: Current authenticated user

    Returns:
        Save confirmation
    """
    try:
        user_id = current_user.get("sub")

        if user_id not in active_analyzers:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No active analysis session"
            )

        analyzer = active_analyzers[user_id]

        # Save session data in background
        background_tasks.add_task(save_session_to_db, user_id, analyzer.analysis_results)

        return APIResponse.success(
            data={"saving": True},
            message="Analysis session save initiated"
        )

    except Exception as e:
        logger.error(f"Failed to save analysis session: {str(e)}")
        raise DatabaseException("Failed to save analysis session")

async def save_session_to_db(user_id: str, results: List[StressAnalysisResult]):
    """Save analysis session to database."""
    try:
        session_data = {
            "user_id": user_id,
            "timestamp": datetime.now(),
            "results": [
                {
                    "stress_level": r.stress_level,
                    "confidence_score": r.confidence_score,
                    "features": r.features,
                    "timestamp": r.timestamp,
                    "recommendations": r.recommendations
                }
                for r in results
            ]
        }

        await db.realtime_sessions.insert_one(session_data)
        logger.info(f"Saved analysis session for user: {user_id}")

    except Exception as e:
        logger.error(f"Failed to save session to DB: {str(e)}")

# Cleanup function for when the app shuts down
def cleanup_analyzers():
    """Clean up all active analyzers."""
    for user_id, analyzer in active_analyzers.items():
        try:
            analyzer.stop_analysis()
        except:
            pass
    active_analyzers.clear()