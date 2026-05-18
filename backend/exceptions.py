"""
Custom exception classes for the API.
"""

from fastapi import HTTPException, status


class UserAlreadyExistsException(HTTPException):
    """Raised when attempting to create a user that already exists."""
    
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail="User with this email already exists"
        )


class InvalidCredentialsException(HTTPException):
    """Raised when authentication fails."""
    
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )


class InvalidTokenException(HTTPException):
    """Raised when token validation fails."""
    
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )


class ProfileNotFoundException(HTTPException):
    """Raised when a profile is not found."""
    
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )


class ProfileAlreadyExistsException(HTTPException):
    """Raised when attempting to create a profile that already exists."""
    
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail="Profile already exists for this user"
        )


class ValidationException(HTTPException):
    """Raised for validation errors."""
    
    def __init__(self, detail: str):
        super().__init__(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=detail
        )


class DatabaseException(HTTPException):
    """Raised for database operation errors."""
    
    def __init__(self, detail: str = "Database operation failed"):
        super().__init__(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=detail
        )
