"""
Profile data models for user profile information.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ProfileCreate(BaseModel):
    """Model for creating a user profile."""
    
    age: int = Field(..., ge=13, le=120, description="User's age")
    gender: str = Field(
        ...,
        min_length=1,
        max_length=50,
        description="User's gender"
    )
    
    class Config:
        """Pydantic config."""
        json_schema_extra = {
            "example": {
                "age": 30,
                "gender": "Male"
            }
        }


class AnalysisRecord(BaseModel):
    """Model for individual stress analysis record."""
    
    score: int = Field(..., ge=0, le=10)
    level: str
    notes: str = ""
    timestamp: datetime


class ProfileResponse(BaseModel):
    """Model for user profile response."""
    
    id: Optional[str] = Field(None, alias="_id")
    user_email: str
    age: int
    gender: str
    stress_score: int = 0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    analysis_history: Optional[list[AnalysisRecord]] = []
    
    class Config:
        """Pydantic config."""
        populate_by_name = True

