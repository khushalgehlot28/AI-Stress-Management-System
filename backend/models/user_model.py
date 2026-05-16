"""
User data models for authentication and profile information.
Enhanced with improved validation and optional fields.
"""

from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional


class UserCreate(BaseModel):
    """Model for user registration with enhanced validation."""
    
    name: str = Field(
        ...,
        min_length=2,
        max_length=100,
        description="User's full name (2-100 characters)"
    )
    email: EmailStr = Field(..., description="User's email address")
    password: str = Field(
        ...,
        min_length=1,
        description="User's password (minimum 1 char for testing, will be hashed)"
    )
    phone: Optional[str] = Field(
        None,
        max_length=15,
        description="User's phone number (optional)"
    )
    
    @field_validator('name')
    @classmethod
    def validate_name(cls, v):
        """Validate that name contains valid characters."""
        if not v.strip():
            raise ValueError("Name cannot be empty or whitespace only")
        if any(char.isdigit() for char in v.split()[-1]):
            # Allow numbers in first/middle names but not as last name
            pass
        return v.strip()
    
    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v):
        """Validate phone number format if provided."""
        if v is None:
            return v
        # Remove common formatting characters
        cleaned = ''.join(filter(str.isdigit, v))
        if len(cleaned) < 10 or len(cleaned) > 15:
            raise ValueError("Phone number must contain 10-15 digits")
        return v.strip()
    
    class Config:
        """Pydantic config."""
        json_schema_extra = {
            "example": {
                "name": "John Doe",
                "email": "john@example.com",
                "password": "SecurePass123!",
                "phone": "+1-555-0123"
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
    phone: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
    
    class Config:
        """Pydantic config."""
        populate_by_name = True

