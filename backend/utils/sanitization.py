"""
Data sanitization and security utilities.
Provides functions for sanitizing user inputs and ensuring data security.
"""

import re
from typing import Any, Dict
from logger import setup_logger

logger = setup_logger(__name__)


def sanitize_string(value: str, max_length: int = 500) -> str:
    """
    Sanitize string input by removing potentially harmful characters.
    
    Args:
        value: String to sanitize
        max_length: Maximum allowed length
    
    Returns:
        Sanitized string
    """
    if not isinstance(value, str):
        return str(value).strip()
    
    # Remove leading/trailing whitespace
    sanitized = value.strip()
    
    # Remove potentially harmful HTML/script tags
    sanitized = re.sub(r'<[^>]*>', '', sanitized)
    
    # Remove null bytes
    sanitized = sanitized.replace('\x00', '')
    
    # Truncate if too long
    if len(sanitized) > max_length:
        sanitized = sanitized[:max_length]
    
    return sanitized


def sanitize_email(email: str) -> str:
    """
    Sanitize email by lowercasing and trimming.
    
    Args:
        email: Email to sanitize
    
    Returns:
        Sanitized email
    """
    return email.strip().lower()


def sanitize_user_input(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Sanitize all string fields in user input dictionary.
    
    Args:
        data: Dictionary of user input
    
    Returns:
        Dictionary with sanitized values
    """
    sanitized = {}
    
    for key, value in data.items():
        if isinstance(value, str):
            if key == 'email':
                sanitized[key] = sanitize_email(value)
            else:
                sanitized[key] = sanitize_string(value)
        else:
            sanitized[key] = value
    
    return sanitized


def is_valid_phone(phone: str) -> bool:
    """
    Validate phone number format.
    
    Args:
        phone: Phone number to validate
    
    Returns:
        True if valid, False otherwise
    """
    if not phone:
        return False
    
    # Remove common formatting characters
    cleaned = re.sub(r'[\s\-\(\)\.+]', '', phone)
    
    # Check if only digits and length between 10 and 15
    return cleaned.isdigit() and 10 <= len(cleaned) <= 15


def mask_sensitive_data(data: Dict[str, Any], sensitive_fields: list = None) -> Dict[str, Any]:
    """
    Mask sensitive fields in a dictionary.
    
    Args:
        data: Dictionary containing sensitive data
        sensitive_fields: List of field names to mask
    
    Returns:
        Dictionary with sensitive fields masked
    """
    if sensitive_fields is None:
        sensitive_fields = ['password', 'token', 'secret']
    
    masked = data.copy()
    
    for field in sensitive_fields:
        if field in masked:
            masked[field] = '***MASKED***'
    
    return masked


def validate_data_types(data: Dict[str, Any], schema: Dict[str, type]) -> tuple[bool, str]:
    """
    Validate that data matches expected types.
    
    Args:
        data: Data to validate
        schema: Dictionary mapping field names to expected types
    
    Returns:
        Tuple of (is_valid, error_message)
    """
    for field, expected_type in schema.items():
        if field not in data:
            return False, f"Missing required field: {field}"
        
        if not isinstance(data[field], expected_type):
            actual_type = type(data[field]).__name__
            expected = expected_type.__name__
            return False, f"Field '{field}' should be {expected}, got {actual_type}"
    
    return True, ""


def remove_nulls(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Remove None/null values from dictionary.
    
    Args:
        data: Dictionary to clean
    
    Returns:
        Dictionary with null values removed
    """
    return {k: v for k, v in data.items() if v is not None}


def normalize_gender(gender: str) -> str:
    """
    Normalize gender value to standard format.
    
    Args:
        gender: Gender value to normalize
    
    Returns:
        Normalized gender value
    """
    valid_genders = {
        'male': 'Male',
        'female': 'Female',
        'other': 'Other',
        'prefer_not_to_say': 'Prefer not to say',
        'prefer not to say': 'Prefer not to say'
    }
    
    normalized = gender.strip().lower()
    return valid_genders.get(normalized, gender)


def check_for_injection_patterns(value: str) -> bool:
    """
    Check if string contains potential injection patterns.
    
    Args:
        value: String to check
    
    Returns:
        True if suspicious patterns found, False otherwise
    """
    # SQL injection patterns
    sql_patterns = [
        r"(\bUNION\b.*\bSELECT\b)",
        r"(\bDROP\b.*\bTABLE\b)",
        r"(\bDELETE\b.*\bFROM\b)",
        r"(\bINSERT\b.*\bINTO\b)",
        r"(';.*--)",
        r"(1'.*OR.*'1')"
    ]
    
    # NoSQL injection patterns
    nosql_patterns = [
        r"(\$where)",
        r"(\$regex)",
        r"(\$ne)",
    ]
    
    all_patterns = sql_patterns + nosql_patterns
    
    for pattern in all_patterns:
        if re.search(pattern, value, re.IGNORECASE):
            logger.warning(f"Potential injection pattern detected in input: {mask_sensitive_data({'input': value})}")
            return True
    
    return False
