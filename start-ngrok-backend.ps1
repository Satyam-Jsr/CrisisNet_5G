# Start ngrok tunnel for CrisisNet 5G Backend
# This exposes the backend API on port 8000 to the internet

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   CrisisNet 5G - Backend Tunnel" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if ngrok is installed
$ngrokInstalled = Get-Command ngrok -ErrorAction SilentlyContinue

if (-not $ngrokInstalled) {
    Write-Host "❌ ngrok is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "To install ngrok:" -ForegroundColor Yellow
    Write-Host "  1. Download from: https://ngrok.com/download" -ForegroundColor White
    Write-Host "  2. Or use winget: winget install ngrok" -ForegroundColor White
    Write-Host "  3. Or use choco: choco install ngrok" -ForegroundColor White
    Write-Host ""
    Write-Host "After installing, run this script again." -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host "✓ ngrok found!" -ForegroundColor Green
Write-Host ""

# Check if backend is running
try {
    $response = Invoke-WebRequest -Uri "https://localhost:8000/" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✓ Backend is running on port 8000" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Backend not detected on HTTPS port 8000" -ForegroundColor Yellow
    Write-Host "   Make sure to start the backend first!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Run in another terminal:" -ForegroundColor White
    Write-Host "   cd backend; python -m uvicorn main:app --ssl-keyfile=../certs/key.pem --ssl-certfile=../certs/cert.pem --host 0.0.0.0 --port 8000 --reload" -ForegroundColor Gray
    Write-Host ""
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne "y") {
        exit 1
    }
}

Write-Host ""
Write-Host "🚀 Starting ngrok tunnel for backend..." -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Note: Copy the HTTPS URL that appears below" -ForegroundColor Yellow
Write-Host "   You'll need to update the frontend configuration with this URL" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the tunnel" -ForegroundColor Gray
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Start ngrok on port 8000
ngrok http 8000
