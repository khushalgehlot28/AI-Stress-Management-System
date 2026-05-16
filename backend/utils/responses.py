"""
Standardized response formatting utilities.
Ensures consistent response structure across all API endpoints.
"""

from typing import Any, Dict, Optional, List
from datetime import datetime


class APIResponse:
    """Standard API response formatter."""
    
    @staticmethod
    def success(
        data: Any = None,
        message: str = "Success",
        status_code: int = 200,
        meta: Optional[Dict] = None
    ) -> Dict:
        """
        Format a successful response.
        
        Args:
            data: Response payload
            message: Success message
            status_code: HTTP status code
            meta: Additional metadata
        
        Returns:
            Formatted response dictionary
        """
        response = {
            "success": True,
            "status_code": status_code,
            "message": message,
            "data": data,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        if meta:
            response["meta"] = meta
        
        return response
    
    @staticmethod
    def error(
        message: str = "Error",
        status_code: int = 400,
        error_code: Optional[str] = None,
        details: Optional[Any] = None
    ) -> Dict:
        """
        Format an error response.
        
        Args:
            message: Error message
            status_code: HTTP status code
            error_code: Machine-readable error code
            details: Additional error details
        
        Returns:
            Formatted error response dictionary
        """
        response = {
            "success": False,
            "status_code": status_code,
            "message": message,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        if error_code:
            response["error_code"] = error_code
        
        if details:
            response["details"] = details
        
        return response
    
    @staticmethod
    def paginated(
        data: List[Any],
        total: int,
        page: int = 1,
        per_page: int = 10,
        message: str = "Success",
        status_code: int = 200
    ) -> Dict:
        """
        Format a paginated response.
        
        Args:
            data: List of items
            total: Total number of items
            page: Current page number
            per_page: Items per page
            message: Success message
            status_code: HTTP status code
        
        Returns:
            Formatted paginated response
        """
        total_pages = (total + per_page - 1) // per_page  # Ceiling division
        
        return {
            "success": True,
            "status_code": status_code,
            "message": message,
            "data": data,
            "pagination": {
                "total": total,
                "page": page,
                "per_page": per_page,
                "total_pages": total_pages,
                "has_next": page < total_pages,
                "has_prev": page > 1
            },
            "timestamp": datetime.utcnow().isoformat()
        }
    
    @staticmethod
    def created(
        data: Any = None,
        message: str = "Resource created successfully",
        resource_id: Optional[str] = None
    ) -> Dict:
        """
        Format a creation response (201).
        
        Args:
            data: Created resource data
            message: Success message
            resource_id: ID of created resource
        
        Returns:
            Formatted creation response
        """
        response = APIResponse.success(
            data=data,
            message=message,
            status_code=201,
            meta={"resource_id": resource_id} if resource_id else None
        )
        return response
    
    @staticmethod
    def updated(
        data: Any = None,
        message: str = "Resource updated successfully"
    ) -> Dict:
        """
        Format an update response.
        
        Args:
            data: Updated resource data
            message: Success message
        
        Returns:
            Formatted update response
        """
        return APIResponse.success(
            data=data,
            message=message,
            status_code=200
        )
    
    @staticmethod
    def deleted(
        message: str = "Resource deleted successfully"
    ) -> Dict:
        """
        Format a deletion response.
        
        Args:
            message: Success message
        
        Returns:
            Formatted deletion response
        """
        return APIResponse.success(
            message=message,
            status_code=204
        )


def format_user_response(user: Dict) -> Dict:
    """
    Format user data for API response (removes sensitive fields).
    
    Args:
        user: User document from database
    
    Returns:
        Formatted user data
    """
    return {
        "id": str(user.get("_id")) if "_id" in user else None,
        "name": user.get("name"),
        "email": user.get("email"),
        "phone": user.get("phone"),
        "is_active": user.get("is_active", True),
        "created_at": user.get("created_at").isoformat() if user.get("created_at") else None,
    }


def format_profile_response(profile: Dict) -> Dict:
    """
    Format profile data for API response.
    
    Args:
        profile: Profile document from database
    
    Returns:
        Formatted profile data
    """
    return {
        "id": str(profile.get("_id")) if "_id" in profile else None,
        "user_email": profile.get("user_email"),
        "age": profile.get("age"),
        "gender": profile.get("gender"),
        "occupation": profile.get("occupation"),
        "stress_score": profile.get("stress_score", 0),
        "stress_level": profile.get("stress_level", "Low Stress"),
        "created_at": profile.get("created_at").isoformat() if profile.get("created_at") else None,
        "updated_at": profile.get("updated_at").isoformat() if profile.get("updated_at") else None,
        "analysis_count": len(profile.get("analysis_history", [])),
    }


def format_analysis_response(analysis: Dict) -> Dict:
    """
    Format analysis record for API response.
    
    Args:
        analysis: Analysis record from database
    
    Returns:
        Formatted analysis data
    """
    return {
        "score": analysis.get("score"),
        "level": analysis.get("level"),
        "notes": analysis.get("notes"),
        "timestamp": analysis.get("timestamp").isoformat() if analysis.get("timestamp") else None,
    }
