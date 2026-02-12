"""
JWT token creation and verification utilities.
"""

from jose import JWTError, jwt
from datetime import datetime, timedelta
from fastapi import Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from config import get_settings
from exceptions import InvalidTokenException
from logger import setup_logger

logger = setup_logger(__name__)
settings = get_settings()

security = HTTPBearer()


def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    """
    Create a JWT access token.
    
    Args:
        data: Payload data to encode
        expires_delta: Optional expiration time delta
    
    Returns:
        Encoded JWT token
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            minutes=settings.access_token_expire_minutes
        )
    
    to_encode.update({"exp": expire})
    
    try:
        encoded_jwt = jwt.encode(
            to_encode,
            settings.secret_key,
            algorithm=settings.algorithm
        )
        logger.info(f"Access token created for user: {data.get('sub')}")
        return encoded_jwt
    except Exception as e:
        logger.error(f"Failed to create access token: {str(e)}")
        raise


def verify_token(token: str) -> dict:
    """
    Verify and decode a JWT token.
    
    Args:
        token: JWT token to verify
    
    Returns:
        Decoded token payload
    
    Raises:
        InvalidTokenException: If token is invalid or expired
    """
    try:
        payload = jwt.decode(
            token,
            settings.secret_key,
            algorithms=[settings.algorithm]
        )
        logger.debug(f"Token verified for user: {payload.get('sub')}")
        return payload
    except JWTError as e:
        logger.warning(f"Token verification failed: {str(e)}")
        raise InvalidTokenException()
    except Exception as e:
        logger.error(f"Unexpected error during token verification: {str(e)}")
        raise InvalidTokenException()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> dict:
    """
    Get current authenticated user from token.
    
    Args:
        credentials: HTTP authorization credentials
    
    Returns:
        Decoded token payload
    
    Raises:
        InvalidTokenException: If token is invalid
    """
    token = credentials.credentials
    payload = verify_token(token)
    
    if payload is None:
        raise InvalidTokenException()
    
    return payload

