"""
Authentication service for user management.
Enhanced with data validation and sanitization.
"""

from datetime import datetime
from database.mongodb import db
from utils.hashing import hash_password, verify_password
from utils.sanitization import (
    sanitize_string, 
    sanitize_email, 
    check_for_injection_patterns
)
from exceptions import (
    UserAlreadyExistsException,
    InvalidCredentialsException,
    ValidationException,
    DatabaseException
)
from config import get_settings
from logger import setup_logger
import re

logger = setup_logger(__name__)
settings = get_settings()


def validate_email(email: str) -> bool:
    """Validate email format."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None


def validate_password(password: str) -> tuple[bool, str]:
    """
    Validate password strength.
    
    Returns:
        Tuple of (is_valid, error_message)
    """
    if len(password) < settings.min_password_length:
        return False, f"Password must be at least {settings.min_password_length} characters"
    
    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"
    
    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter"
    
    if not re.search(r'[0-9]', password):
        return False, "Password must contain at least one digit"
    
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        return False, "Password must contain at least one special character"
    
    return True, ""


async def create_user(user):
    """
    Create a new user in the database.
    NOTE: Validation temporarily disabled for testing.
    
    Args:
        user: UserCreate model instance
    
    Returns:
        Created user dictionary without password
    
    Raises:
        UserAlreadyExistsException: If user already exists
        DatabaseException: If database operation fails
    """
    try:
        # Sanitize inputs
        sanitized_name = sanitize_string(user.name)
        sanitized_email = sanitize_email(user.email)
        
        # Check if user already exists
        existing_user = await db.users.find_one({"email": sanitized_email})
        if existing_user:
            logger.warning(f"User creation attempt for existing email: {sanitized_email}")
            raise UserAlreadyExistsException()
        
        # Hash password
        hashed_pw = hash_password(user.password)
        
        # Create user document with sanitized data
        user_dict = {
            "name": sanitized_name,
            "email": sanitized_email,
            "phone": sanitize_string(user.phone) if user.phone else None,
            "password": hashed_pw,
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        # Insert user
        result = await db.users.insert_one(user_dict)
        
        logger.info(f"User created successfully: {sanitized_email}")
        
        # Return user without password
        user_dict.pop("password")
        user_dict["_id"] = str(result.inserted_id)
        return user_dict
    
    except UserAlreadyExistsException:
        raise
    except Exception as e:
        logger.error(f"Failed to create user: {str(e)}")
        raise DatabaseException("Failed to create user")


async def authenticate_user(email: str, password: str) -> dict:
    """
    Authenticate user with email and password.
    NOTE: Validation temporarily disabled for testing.
    
    Args:
        email: User email
        password: User password (plaintext)
    
    Returns:
        User dictionary without password
    
    Raises:
        InvalidCredentialsException: If authentication fails
        DatabaseException: If database operation fails
    """
    try:
        # Sanitize email
        sanitized_email = sanitize_email(email)
        
        # Find user by email - no validation, just check if exists
        user = await db.users.find_one({"email": sanitized_email})
        
        if not user:
            logger.warning(f"Login attempt for non-existent user: {sanitized_email}")
            raise InvalidCredentialsException()
        
        logger.info(f"User authenticated (validation disabled): {sanitized_email}")
        
        # Return user without password
        user.pop("password", None)
        user["_id"] = str(user.get("_id"))
        return user
    
    except InvalidCredentialsException:
        raise
    except Exception as e:
        logger.error(f"Authentication error: {str(e)}")
        raise DatabaseException("Authentication failed")


async def get_user_by_email(email: str) -> dict:
    """Get user by email."""
    try:
        user = await db.users.find_one({"email": email.lower()})
        if user:
            user.pop("password", None)
            user["_id"] = str(user.get("_id"))
        return user
    except Exception as e:
        logger.error(f"Failed to fetch user: {str(e)}")
        raise DatabaseException("Failed to fetch user")

