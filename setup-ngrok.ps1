# CrisisNet 5G - Complete Ngrok Setup Guide
# This script helps you set up ngrok tunnels for global access

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   CrisisNet 5G - Ngrok Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if ngrok is installed
$ngrokInstalled = Get-Command ngrok -ErrorAction SilentlyContinue

if (-not $ngrokInstalled) {
    Write-Host "❌ ngrok is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "📥 Please install ngrok first:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Option 1 - Download directly:" -ForegroundColor White
    Write-Host "   1. Go to: https://ngrok.com/download" -ForegroundColor Gray
    Write-Host "   2. Download and extract ngrok.exe" -ForegroundColor Gray
    Write-Host "   3. Add to PATH or place in project folder" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Option 2 - Use winget (Windows 10+):" -ForegroundColor White
    Write-Host "   winget install ngrok" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Option 3 - Use Chocolatey:" -ForegroundColor White
    Write-Host "   choco install ngrok" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Then run this script again." -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host "✓ ngrok is installed!" -ForegroundColor Green
Write-Host ""

# Check ngrok authentication
Write-Host "🔑 Checking ngrok authentication..." -ForegroundColor Cyan
$ngrokConfigPath = "$env:USERPROFILE\.ngrok2\ngrok.yml"

if (Test-Path $ngrokConfigPath) {
    Write-Host "✓ ngrok is configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  ngrok is not authenticated!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To use ngrok, you need to:" -ForegroundColor White
    Write-Host "  1. Sign up at: https://dashboard.ngrok.com/signup" -ForegroundColor Gray
    Write-Host "  2. Get your auth token from: https://dashboard.ngrok.com/get-started/your-authtoken" -ForegroundColor Gray
    Write-Host "  3. Run: ngrok authtoken YOUR_TOKEN" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Note: Free tier allows 1 tunnel at a time" -ForegroundColor Yellow
    Write-Host "      For 2+ simultaneous tunnels, upgrade to paid plan" -ForegroundColor Yellow
    Write-Host ""
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Setup Instructions" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "📋 STEP 1: Start Backend with HTTPS" -ForegroundColor Yellow
Write-Host "   Open Terminal 1 and run:" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Gray
Write-Host "   python -m uvicorn main:app --ssl-keyfile=../certs/key.pem --ssl-certfile=../certs/cert.pem --host 0.0.0.0 --port 8000 --reload" -ForegroundColor Gray
Write-Host ""

Write-Host "📋 STEP 2: Start Backend Ngrok Tunnel" -ForegroundColor Yellow
Write-Host "   Open Terminal 2 and run:" -ForegroundColor White
Write-Host "   .\start-ngrok-backend.ps1" -ForegroundColor Gray
Write-Host "   Copy the HTTPS URL (e.g., https://abc123.ngrok.io)" -ForegroundColor Gray
Write-Host ""

Write-Host "📋 STEP 3: Configure Frontend" -ForegroundColor Yellow
Write-Host "   Edit: frontend\src\config.js" -ForegroundColor White
Write-Host "   Set BACKEND_NGROK_URL to your backend ngrok URL" -ForegroundColor Gray
Write-Host "   Example: BACKEND_NGROK_URL: 'https://abc123.ngrok.io'" -ForegroundColor Gray
Write-Host ""

Write-Host "📋 STEP 4: Start Frontend" -ForegroundColor Yellow
Write-Host "   Open Terminal 3 and run:" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""

Write-Host "📋 STEP 5: Start Frontend Ngrok Tunnel (Optional)" -ForegroundColor Yellow
Write-Host "   If you have ngrok premium (2+ tunnels):" -ForegroundColor White
Write-Host "   Open Terminal 4 and run:" -ForegroundColor White
Write-Host "   .\start-ngrok-frontend.ps1" -ForegroundColor Gray
Write-Host ""
Write-Host "   If you have free ngrok:" -ForegroundColor White
Write-Host "   Share your local network URL: http://YOUR_IP:5175" -ForegroundColor Gray
Write-Host "   Or use the backend ngrok URL with local frontend" -ForegroundColor Gray
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Quick Start Option" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "For ngrok FREE users (1 tunnel):" -ForegroundColor Yellow
Write-Host "  1. Start backend locally" -ForegroundColor White
Write-Host "  2. Start backend ngrok tunnel" -ForegroundColor White
Write-Host "  3. Configure frontend with ngrok URL" -ForegroundColor White
Write-Host "  4. Start frontend locally" -ForegroundColor White
Write-Host "  5. Access via: http://localhost:5175" -ForegroundColor White
Write-Host "     or your local IP: http://192.168.x.x:5175" -ForegroundColor White
Write-Host ""

Write-Host "For ngrok PAID users (multiple tunnels):" -ForegroundColor Yellow
Write-Host "  1. Start backend + backend tunnel" -ForegroundColor White
Write-Host "  2. Start frontend + frontend tunnel" -ForegroundColor White
Write-Host "  3. Access from anywhere using frontend ngrok URL" -ForegroundColor White
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Mobile Reporter Access" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "After setup, mobile users can access:" -ForegroundColor White
Write-Host "  Frontend Ngrok URL + /reporter" -ForegroundColor Gray
Write-Host "  Example: https://xyz789.ngrok.io/reporter" -ForegroundColor Gray
Write-Host ""

Write-Host "✅ Setup guide complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
