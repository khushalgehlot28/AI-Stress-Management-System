"""
Database indexes setup and schema documentation.
Defines all required MongoDB indexes for optimal performance.
"""

from motor.motor_asyncio import AsyncIOMotorDatabase
from logger import setup_logger

logger = setup_logger(__name__)


async def create_indexes(db: AsyncIOMotorDatabase):
    """
    Create all required database indexes for performance and uniqueness constraints.
    
    Args:
        db: Motor AsyncIOMotorDatabase instance
    """
    try:
        # User collection indexes
        await db.users.create_index("email", unique=True)
        logger.info("Created unique index on users.email")
        
        await db.users.create_index("created_at")
        logger.info("Created index on users.created_at")
        
        await db.users.create_index("is_active")
        logger.info("Created index on users.is_active")
        
        # Profile collection indexes
        await db.profiles.create_index("user_email", unique=True)
        logger.info("Created unique index on profiles.user_email")
        
        await db.profiles.create_index("created_at")
        logger.info("Created index on profiles.created_at")
        
        await db.profiles.create_index("stress_score")
        logger.info("Created index on profiles.stress_score")
        
        await db.profiles.create_index("stress_level")
        logger.info("Created index on profiles.stress_level")
        
        # Compound indexes
        await db.profiles.create_index([("user_email", 1), ("created_at", -1)])
        logger.info("Created compound index on profiles.user_email, created_at")
        
        # Text search index for notes
        await db.profiles.create_index([("analysis_history.notes", "text")])
        logger.info("Created text index on analysis_history.notes")
        
        logger.info("All database indexes created successfully")
        return True
        
    except Exception as e:
        logger.error(f"Failed to create indexes: {str(e)}")
        return False


"""
DATABASE SCHEMA DOCUMENTATION

================================
USER COLLECTION SCHEMA
================================

Collection: users
Description: Stores user authentication and account information

{
  _id: ObjectId,
  name: String (2-100 chars) - User's full name
  email: String - User's email (UNIQUE, normalized to lowercase)
  phone: String (optional) - User's phone number (10-15 digits)
  password: String - Bcrypt hashed password
  is_active: Boolean - Account active status
  created_at: Date - Account creation timestamp
  updated_at: Date - Last update timestamp
}

Indexes:
  - email (UNIQUE) - For fast email lookups and enforcing uniqueness
  - created_at - For querying users by registration date
  - is_active - For filtering active/inactive users


================================
PROFILE COLLECTION SCHEMA
================================

Collection: profiles
Description: Stores user profile information and stress analysis history

{
  _id: ObjectId,
  user_email: String - User's email (UNIQUE, links to users collection)
  age: Integer (13-120) - User's age
  gender: String (enum: Male, Female, Other, Prefer not to say)
  occupation: String (optional, max 100) - User's occupation
  stress_score: Integer (0-10) - Current stress score
  stress_level: String (enum: Low Stress, Moderate Stress, High Stress)
  created_at: Date - Profile creation timestamp
  updated_at: Date - Last profile update timestamp
  last_analysis: Date - Timestamp of most recent analysis
  analysis_history: Array[Object] - Array of stress analysis records
    [
      {
        score: Integer (0-10) - Stress score for this analysis
        level: String - Stress level (Low, Moderate, High)
        notes: String (max 500) - Optional notes about the analysis
        timestamp: Date - When this analysis was recorded
      }
    ]
}

Indexes:
  - user_email (UNIQUE) - For fast profile lookups
  - created_at - For querying profiles by creation date
  - stress_score - For filtering by stress level
  - stress_level - For stress level grouping
  - (user_email, created_at DESC) - Compound index for efficient queries
  - analysis_history.notes (TEXT) - Full-text search on analysis notes


================================
DATA TYPES AND CONSTRAINTS
================================

String Fields:
  - Max lengths enforced
  - HTML/script tags removed
  - Null bytes removed
  - Trimmed and normalized

Email:
  - Stored in lowercase
  - RFC 5322 validation
  - Unique constraint

Age:
  - Must be integer 13-120
  - Validated on input

Stress Score:
  - Must be integer 0-10
  - Used for categorization

Timestamps:
  - ISO 8601 format when serialized
  - UTC timezone
  - Set to datetime.utcnow() on creation/updates


================================
DATA INTEGRITY RULES
================================

1. One profile per user
   - profiles.user_email is UNIQUE
   - Links to users.email

2. Email uniqueness
   - users.email is UNIQUE
   - Normalized to lowercase

3. Password security
   - Stored as bcrypt hash
   - Never returned in API responses
   - Min 8 characters required

4. Timestamp tracking
   - created_at set once on insert
   - updated_at updated on every modification
   - last_analysis updated with stress analysis

5. Analysis history
   - Automatically appended with new analyses
   - Includes score, level, notes, timestamp
   - Can be paginated for large datasets

6. Soft delete ready
   - is_active flag can implement soft deletes
   - Index allows efficient inactive user queries


================================
MIGRATION GUIDELINES
================================

To add new fields:
1. Create migration script
2. Update schema definition above
3. Update Pydantic models
4. Add corresponding indexes if needed
5. Test with existing data

Example migration for new field:
  db.profiles.update_many({}, {$set: {new_field: default_value}})
"""
