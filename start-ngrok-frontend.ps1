# Start ngrok tunnel for CrisisNet 5G Frontend
# This exposes the frontend on port 5175 to the internet

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   CrisisNet 5G - Frontend Tunnel" -ForegroundColor Cyan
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
    exit 1
}

Write-Host "✓ ngrok found!" -ForegroundColor Green
Write-Host ""

# Check which port frontend is on
$frontendPort = 5175
$portFound = $false

foreach ($port in @(5175, 5173, 5174)) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:$port" -UseBasicParsing -TimeoutSec 1 -ErrorAction Stop
        Write-Host "✓ Frontend is running on port $port" -ForegroundColor Green
        $frontendPort = $port
        $portFound = $true
        break
    } catch {
        # Try next port
    }
}

if (-not $portFound) {
    Write-Host "⚠️  Frontend not detected" -ForegroundColor Yellow
    Write-Host "   Make sure to start the frontend first!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Run in another terminal:" -ForegroundColor White
    Write-Host "   cd frontend; npm run dev" -ForegroundColor Gray
    Write-Host ""
    $frontendPort = 5175
}

Write-Host ""
Write-Host "🚀 Starting ngrok tunnel for frontend on port $frontendPort..." -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Access your app using the HTTPS URL below" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the tunnel" -ForegroundColor Gray
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Start ngrok
ngrok http $frontendPort
