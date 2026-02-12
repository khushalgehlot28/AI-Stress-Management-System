"""
Authentication service for user management.
"""

from database.mongodb import db
from utils.hashing import hash_password, verify_password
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
    
    Args:
        user: UserCreate model instance
    
    Returns:
        Created user dictionary without password
    
    Raises:
        UserAlreadyExistsException: If user already exists
        ValidationException: If validation fails
        DatabaseException: If database operation fails
    """
    try:
        # Validate email
        if not validate_email(user.email):
            raise ValidationException("Invalid email format")
        
        # Validate password
        is_valid, error_msg = validate_password(user.password)
        if not is_valid:
            raise ValidationException(error_msg)
        
        # Check if user already exists
        existing_user = await db.users.find_one({"email": user.email.lower()})
        if existing_user:
            logger.warning(f"User creation attempt for existing email: {user.email}")
            raise UserAlreadyExistsException()
        
        # Hash password
        hashed_pw = hash_password(user.password)
        
        # Create user document
        user_dict = {
            "name": user.name.strip(),
            "email": user.email.lower(),
            "password": hashed_pw,
            "is_active": True,
            "created_at": __import__('datetime').datetime.utcnow()
        }
        
        # Insert user
        result = await db.users.insert_one(user_dict)
        
        logger.info(f"User created successfully: {user.email}")
        
        # Return user without password
        user_dict.pop("password")
        user_dict["_id"] = str(result.inserted_id)
        return user_dict
    
    except (UserAlreadyExistsException, ValidationException):
        raise
    except Exception as e:
        logger.error(f"Failed to create user: {str(e)}")
        raise DatabaseException("Failed to create user")


async def authenticate_user(email: str, password: str) -> dict:
    """
    Authenticate user with email and password.
    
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
        # Find user by email
        user = await db.users.find_one({"email": email.lower()})
        
        if not user:
            logger.warning(f"Login attempt for non-existent user: {email}")
            raise InvalidCredentialsException()
        
        # Verify password
        if not verify_password(password, user["password"]):
            logger.warning(f"Failed login attempt for user: {email}")
            raise InvalidCredentialsException()
        
        # Check if user is active
        if not user.get("is_active", True):
            raise InvalidCredentialsException()
        
        logger.info(f"User authenticated successfully: {email}")
        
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

