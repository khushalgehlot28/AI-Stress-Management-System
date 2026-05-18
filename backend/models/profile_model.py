"""
Profile data models for user profile information.
Enhanced with better validation and data structure.
"""

from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime
from enum import Enum


class GenderEnum(str, Enum):
    """Gender enumeration for profile validation."""
    MALE = "Male"
    FEMALE = "Female"
    OTHER = "Other"
    PREFER_NOT_SAY = "Prefer not to say"


class StressLevelEnum(str, Enum):
    """Stress level enumeration."""
    LOW = "Low Stress"
    MODERATE = "Moderate Stress"
    HIGH = "High Stress"


class ProfileCreate(BaseModel):
    """Model for creating a user profile with enhanced validation."""
    
    age: int = Field(
        ..., 
        ge=13, 
        le=120, 
        description="User's age (13-120 years)"
    )
    gender: GenderEnum = Field(
        ..., 
        description="User's gender (Male, Female, Other, or Prefer not to say)"
    )
    occupation: Optional[str] = Field(
        None,
        max_length=100,
        description="User's occupation (optional)"
    )
    
    @field_validator('age')
    @classmethod
    def validate_age(cls, v):
        """Ensure age is reasonable."""
        if v < 13:
            raise ValueError("Must be at least 13 years old")
        if v > 120:
            raise ValueError("Age must be realistic")
        return v
    
    class Config:
        """Pydantic config."""
        json_schema_extra = {
            "example": {
                "age": 30,
                "gender": "Male",
                "occupation": "Software Engineer"
            }
        }


class AnalysisRecord(BaseModel):
    """Model for individual stress analysis record."""
    
    score: int = Field(..., ge=0, le=10, description="Stress score 0-10")
    level: StressLevelEnum = Field(..., description="Stress level category")
    notes: str = Field(default="", max_length=500, description="Optional notes")
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ProfileResponse(BaseModel):
    """Model for user profile response."""
    
    id: Optional[str] = Field(None, alias="_id")
    user_email: str
    age: int
    gender: GenderEnum
    occupation: Optional[str] = None
    stress_score: int = Field(default=0, ge=0, le=10)
    stress_level: StressLevelEnum = Field(default=StressLevelEnum.LOW)
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    analysis_history: Optional[list[AnalysisRecord]] = Field(default_factory=list)
    
    class Config:
        """Pydantic config."""
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "_id": "507f1f77bcf86cd799439011",
                "user_email": "user@example.com",
                "age": 30,
                "gender": "Male",
                "occupation": "Engineer",
                "stress_score": 5,
                "stress_level": "Moderate Stress",
                "analysis_history": [],
                "created_at": "2024-01-15T10:30:00",
                "updated_at": "2024-01-15T10:30:00"
            }
        }

