# AI Stress Management System - Backend API

## Overview

This is the backend API for the AI Stress Management System, built with **FastAPI** and **MongoDB**. It provides secure authentication, user profile management, stress analysis, and dashboard features.

## Key Features

### Security Enhancements
- ✅ **JWT Authentication** with secure token management
- ✅ **Password Hashing** using bcrypt with salt
- ✅ **Password Validation** with strength requirements
- ✅ **CORS Support** for cross-origin requests
- ✅ **Rate Limiting** to prevent abuse
- ✅ **Environment Variable Protection** for secrets

### Code Quality Improvements
- ✅ **Comprehensive Logging** across all modules
- ✅ **Custom Exception Handling** with meaningful error messages
- ✅ **Input Validation** using Pydantic models
- ✅ **API Documentation** with Swagger/OpenAPI
- ✅ **Error Handling Middleware** for graceful error responses
- ✅ **Type Hints** throughout codebase

### API Features
- ✅ **Health Check Endpoint** for monitoring
- ✅ **User Authentication** (signup/login)
- ✅ **Profile Management** (create/read/update)
- ✅ **Stress Analysis** with recommendations
- ✅ **Dashboard** with statistics
- ✅ **Detailed Error Messages** for debugging

## Tech Stack

- **Framework**: FastAPI 0.104+
- **Database**: MongoDB with Motor (async driver)
- **Authentication**: JWT (python-jose)
- **Password Hashing**: bcrypt via passlib
- **Validation**: Pydantic with EmailStr
- **Rate Limiting**: slowapi
- **Logging**: Python's built-in logging module
- **CORS**: FastAPI middleware

## Project Structure

```
backend/
├── app.py                      # Main FastAPI application
├── config.py                   # Configuration and settings
├── exceptions.py               # Custom exception classes
├── logger.py                   # Logging configuration
├── requirements.txt            # Python dependencies
├── .env.example               # Environment variables template
├── database/
│   ├── __init__.py
│   └── mongodb.py             # MongoDB connection
├── models/
│   ├── __init__.py
│   ├── user_model.py          # User Pydantic models
│   └── profile_model.py       # Profile Pydantic models
├── routes/
│   ├── __init__.py
│   ├── auth.py                # Authentication endpoints
│   ├── profile.py             # Profile management endpoints
│   ├── analyze.py             # Stress analysis endpoints
│   └── dashboard.py           # Dashboard endpoints
├── services/
│   ├── __init__.py
│   └── auth_service.py        # Authentication business logic
└── utils/
    ├── __init__.py
    ├── hashing.py             # Password hashing utilities
    └── jwt_handler.py         # JWT token utilities
```

## Installation

### Prerequisites
- Python 3.8+
- MongoDB 4.0+
- pip or conda

### Setup Steps

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv venv
   # Windows
   venv\Scripts\activate
   # Linux/Mac
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   ```bash
   # Create .env file from template
   cp .env.example .env
   
   # Edit .env with your configuration
   # Important: Change SECRET_KEY to a secure random string
   ```

5. **Ensure MongoDB is running**
   ```bash
   # MongoDB should be accessible at mongodb://localhost:27017
   ```

6. **Run the application**
   ```bash
   uvicorn app:app --reload
   ```

The API will be available at `http://localhost:8000`

## Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Database Configuration
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=aistress_db

# JWT Configuration
SECRET_KEY=your_very_secure_random_key_here_min_32_chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=7

# Application Configuration
DEBUG=False
LOG_LEVEL=INFO
API_VERSION=v1

# CORS Configuration
CORS_ORIGINS=["http://localhost:3000","http://localhost:5173"]

# Rate Limiting (requests per period)
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_PERIOD=60

# Password Configuration
MIN_PASSWORD_LENGTH=8
```

### Generating a Secure Secret Key

```python
import secrets
print(secrets.token_urlsafe(32))
```

## API Endpoints

### Authentication

#### POST `/auth/signup`
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### POST `/auth/login`
Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

#### GET `/auth/me`
Get current authenticated user info.

**Headers:**
```
Authorization: Bearer <access_token>
```

### Profile Management

#### POST `/profile/create`
Create user profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "age": 30,
  "gender": "Male"
}
```

#### GET `/profile/me`
Get current user's profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

#### PUT `/profile/me`
Update user profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "age": 31,
  "gender": "Male"
}
```

### Stress Analysis

#### POST `/analyze/`
Analyze stress and get recommendations.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "score": 7,
  "notes": "Had a stressful day at work"
}
```

**Response:**
```json
{
  "stress_level": "High Stress",
  "score": 7,
  "recommendations": [
    "Seek professional counseling support",
    "Implement daily stress management techniques",
    "Increase physical exercise",
    "Consider lifestyle changes",
    "Reach out to mental health resources"
  ],
  "timestamp": "2024-02-12T10:30:00.000000"
}
```

### Dashboard

#### GET `/dashboard/`
Get user dashboard with statistics.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "message": "Dashboard data fetched successfully",
  "user": {
    "email": "john@example.com",
    "age": 30,
    "gender": "Male",
    "stress_score": 7,
    "created_at": "2024-02-01T10:00:00.000000"
  },
  "statistics": {
    "total_analyses": 5,
    "current_stress_level": "High Stress",
    "last_analysis": "2024-02-12T10:30:00.000000",
    "average_stress": 6.5
  }
}
```

### Health Check

#### GET `/health`
Check API health status.

**Response:**
```json
{
  "status": "healthy",
  "message": "Backend API is running",
  "version": "1.0.0"
}
```

## Password Requirements

Passwords must meet the following criteria:
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one digit (0-9)
- At least one special character (!@#$%^&*(),.?":{}|<>)

Example: `SecurePass123!`

## Error Handling

The API returns meaningful error responses:

```json
{
  "detail": "Invalid email or password",
  "type": "auth_error"
}
```

**Common Error Types:**
- `validation_error` - Input validation failed
- `auth_error` - Authentication failed
- `token_error` - JWT token invalid/expired
- `not_found_error` - Resource not found
- `user_exists_error` - User already exists
- `profile_exists_error` - Profile already exists
- `database_error` - Database operation failed
- `rate_limit_error` - Too many requests
- `server_error` - Internal server error

## Testing

### Manual Testing with cURL

```bash
# Signup
curl -X POST "http://localhost:8000/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"SecurePass123!"}'

# Login
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"SecurePass123!"}'

# Create Profile (replace TOKEN with actual token)
curl -X POST "http://localhost:8000/profile/create" \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"age":30,"gender":"Male"}'

# Get Profile
curl -X GET "http://localhost:8000/profile/me" \
  -H "Authorization: Bearer TOKEN"
```

## Logging

The application logs are categorized by level:
- **INFO**: Important application events
- **WARNING**: Warning messages for potential issues
- **ERROR**: Error messages for failures
- **DEBUG**: Detailed debug information

Log format: `TIMESTAMP - MODULE - LEVEL - MESSAGE`

Example:
```
2024-02-12 10:30:00,123 - services.auth_service - INFO - User created successfully: john@example.com
```

## Security Best Practices

1. **Always use HTTPS** in production
2. **Store `.env`** file securely and never commit to git
3. **Use strong SECRET_KEY** (minimum 32 characters)
4. **Regularly update dependencies** for security patches
5. **Enable rate limiting** to prevent brute force attacks
6. **Use environment-specific configurations**
7. **Enable logging** for audit trails
8. **Validate all user inputs** (already implemented with Pydantic)

## Development

### Running Tests
```bash
pytest tests/
```

### Code Formatting
```bash
# Using black
black --line-length 100 backend/

# Using isort for imports
isort backend/
```

### Type Checking
```bash
# Using mypy
mypy backend/
```

## API Documentation

### Swagger UI
Visit `http://localhost:8000/api/docs` for interactive API documentation.

### ReDoc
Visit `http://localhost:8000/redoc` for alternative API documentation.

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URL` in `.env`
- Verify network connectivity

### Token Expired Error
- Tokens expire after `ACCESS_TOKEN_EXPIRE_MINUTES`
- User must login again to get a new token

### Rate Limit Exceeded
- Wait before making additional requests
- Adjust `RATE_LIMIT_REQUESTS` and `RATE_LIMIT_PERIOD` in `.env`

### CORS Errors
- Check `CORS_ORIGINS` in `.env` includes frontend URL
- Ensure frontend is making requests to correct backend URL

## Performance Optimization

1. **Database Indexing**: Ensure MongoDB has indexes on frequently queried fields
2. **Connection Pooling**: Motor handles async connection pooling automatically
3. **Caching**: Consider implementing caching for static data
4. **Async Operations**: All database operations are async for better performance

## Contributing

1. Follow the existing code structure
2. Add type hints to all functions
3. Write docstrings for all modules, classes, and functions
4. Use meaningful variable names
5. Keep functions small and focused
6. Add error handling for all external operations

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions, please reach out to the development team.

---

**Last Updated**: February 12, 2024
**Version**: 1.0.0
