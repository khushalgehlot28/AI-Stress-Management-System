"""
User data models for authentication and profile information.
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional


class UserCreate(BaseModel):
    """Model for user registration."""
    
    name: str = Field(
        ...,
        min_length=2,
        max_length=100,
        description="User's full name"
    )
    email: EmailStr = Field(..., description="User's email address")
    password: str = Field(
        ...,
        min_length=8,
        description="User's password (will be hashed)"
    )
    
    class Config:
        """Pydantic config."""
        json_schema_extra = {
            "example": {
                "name": "John Doe",
                "email": "john@example.com",
                "password": "SecurePass123!"
            }
        }


class UserLogin(BaseModel):
    """Model for user login."""
    
    email: EmailStr = Field(..., description="User's email address")
    password: str = Field(..., description="User's password")
    
    class Config:
        """Pydantic config."""
        json_schema_extra = {
            "example": {
                "email": "john@example.com",
                "password": "SecurePass123!"
            }
        }


class UserResponse(BaseModel):
    """Model for user response (without password)."""
    
    id: Optional[str] = Field(None, alias="_id")
    name: str
    email: str
    is_active: bool = True
    created_at: Optional[str] = None
    
    class Config:
        """Pydantic config."""
        populate_by_name = True

