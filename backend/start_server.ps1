Set-Location d:\AI-Stress-Management-System\backend
Write-Host "Starting AI Stress Management Backend..."
Write-Host "Port: 8001"
Write-Host "API Docs: http://localhost:8001/api/docs"
Write-Host ""
python -m uvicorn app:app --host 127.0.0.1 --port 8001
