# Backend Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Setup Environment
```bash
# Copy the example env file
cp .env.example .env

# Edit .env and set required values:
# - MONGODB_URL: your MongoDB connection string
# - SECRET_KEY: a secure random string (at least 32 chars)
```

### 3. Generate Secure Secret Key (if needed)
```python
# Run in Python interpreter
import secrets
print(secrets.token_urlsafe(32))
# Copy the output to SECRET_KEY in .env
```

### 4. Start MongoDB
```bash
# Make sure MongoDB is running
# Windows: mongod
# Or use MongoDB Atlas cloud connection
```

### 5. Run the Server
```bash
uvicorn app:app --reload
```

The API will be available at: `http://localhost:8000`

## API Documentation
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/redoc

## Example: User Registration & Login

### Step 1: Register User
```bash
curl -X POST "http://localhost:8000/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### Step 2: Login
```bash
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

Response will contain `access_token`. Copy this token.

### Step 3: Create Profile (use token from login)
```bash
TOKEN="your_access_token_here"

curl -X POST "http://localhost:8000/profile/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 30,
    "gender": "Male"
  }'
```

### Step 4: Analyze Stress
```bash
curl -X POST "http://localhost:8000/analyze/" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "score": 7,
    "notes": "Feeling stressed"
  }'
```

## Key Enhancements Made

### 1. **Security**
- JWT token-based authentication
- Bcrypt password hashing
- Password strength validation
- CORS configuration
- Rate limiting protection

### 2. **Code Quality**
- Comprehensive logging system
- Custom exception classes
- Input validation with Pydantic
- Type hints throughout
- Detailed docstrings

### 3. **Error Handling**
- Custom exception handlers
- Meaningful error messages
- Proper HTTP status codes
- Error type classification

### 4. **API Features**
- Health check endpoint
- API documentation with Swagger
- Structured responses
- Comprehensive error information

### 5. **Database**
- Async MongoDB operations with Motor
- Connection pooling
- Structured collection design
- Proper indexing support

## Troubleshooting

**Port already in use:**
```bash
uvicorn app:app --reload --port 8001
```

**MongoDB connection issues:**
- Check if mongod is running
- Verify MONGODB_URL in .env
- Check network connectivity

**Import errors:**
```bash
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

**Environment variables not loading:**
- Ensure .env file exists in backend directory
- Restart the server after editing .env
- Check file encoding is UTF-8

## Performance Tips

1. Enable database query caching in production
2. Use connection pooling (already configured)
3. Implement payload compression middleware
4. Monitor API logs for slow endpoints
5. Consider adding pagination for list endpoints

## Production Deployment

1. Change `DEBUG=False` in .env
2. Set a strong `SECRET_KEY`
3. Use a production ASGI server (Gunicorn)
4. Set up HTTPS/SSL certificate
5. Use production MongoDB instance
6. Enable rate limiting
7. Set up monitoring and alerts
8. Configure backup strategy

## Next Steps

1. Test all endpoints with the provided cURL examples
2. Connect frontend to these API endpoints
3. Monitor logs for any issues
4. Optimize database queries as needed
5. Add more stress analysis features
6. Implement analytics and reporting

---

For detailed API documentation, see [BACKEND_ENHANCEMENTS.md](BACKEND_ENHANCEMENTS.md)
