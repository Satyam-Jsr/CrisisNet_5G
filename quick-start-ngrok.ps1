# Quick Start CrisisNet 5G with Ngrok Backend
# For free tier users - exposes backend only

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CrisisNet 5G - Quick Start (Ngrok)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check ngrok
$ngrokInstalled = Get-Command ngrok -ErrorAction SilentlyContinue
if (-not $ngrokInstalled) {
    Write-Host "❌ ngrok not installed. Run .\setup-ngrok.ps1 for instructions" -ForegroundColor Red
    exit 1
}

Write-Host "This script will:" -ForegroundColor Yellow
Write-Host "  1. Guide you through backend ngrok setup" -ForegroundColor White
Write-Host "  2. Help configure frontend" -ForegroundColor White
Write-Host "  3. Provide the URLs to share" -ForegroundColor White
Write-Host ""

Write-Host "📋 Prerequisites:" -ForegroundColor Yellow
Write-Host "  • Backend should be running on port 8000" -ForegroundColor White
Write-Host "  • Frontend should be running on port 5175/5173" -ForegroundColor White
Write-Host ""

$continue = Read-Host "Continue? (y/n)"
if ($continue -ne "y") {
    exit 0
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Step 1: Check Backend" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$backendRunning = $false
try {
    $response = Invoke-WebRequest -Uri "https://localhost:8000/" -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
    Write-Host "✓ Backend is running!" -ForegroundColor Green
    $backendRunning = $true
} catch {
    Write-Host "❌ Backend not detected on port 8000" -ForegroundColor Red
    Write-Host ""
    Write-Host "Start backend in another terminal:" -ForegroundColor Yellow
    Write-Host "cd backend" -ForegroundColor Gray
    Write-Host "python -m uvicorn main:app --ssl-keyfile=../certs/key.pem --ssl-certfile=../certs/cert.pem --host 0.0.0.0 --port 8000 --reload" -ForegroundColor Gray
    Write-Host ""
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Step 2: Get Ngrok URL" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Starting ngrok for backend..." -ForegroundColor Yellow
Write-Host ""
Write-Host "⚠️  IMPORTANT: Copy the HTTPS URL that appears" -ForegroundColor Yellow
Write-Host "   (e.g., https://abc123.ngrok.io)" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Then:" -ForegroundColor Yellow
Write-Host "   1. Press Ctrl+C to stop ngrok" -ForegroundColor White
Write-Host "   2. Follow next instructions" -ForegroundColor White
Write-Host ""

Read-Host "Press Enter to start ngrok"

Write-Host ""
Write-Host "Starting ngrok tunnel..." -ForegroundColor Cyan
Write-Host ""

# Start ngrok in background and capture URL
$ngrokProcess = Start-Process -FilePath "ngrok" -ArgumentList "http", "8000", "--log=stdout" -NoNewWindow -PassThru -RedirectStandardOutput "ngrok-output.txt"

Write-Host "Waiting for tunnel to establish..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Try to get tunnel info
try {
    $tunnelInfo = Invoke-RestMethod -Uri "http://localhost:4040/api/tunnels" -ErrorAction Stop
    $httpsUrl = ($tunnelInfo.tunnels | Where-Object { $_.proto -eq "https" }).public_url
    
    if ($httpsUrl) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "✅ Backend Ngrok URL: $httpsUrl" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host ""
        
        Set-Clipboard -Value $httpsUrl
        Write-Host "✓ URL copied to clipboard!" -ForegroundColor Green
        Write-Host ""
        
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host "  Step 3: Configure Frontend" -ForegroundColor Cyan
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host ""
        
        Write-Host "Open this file:" -ForegroundColor Yellow
        Write-Host "  frontend\src\config.js" -ForegroundColor White
        Write-Host ""
        Write-Host "Change this line:" -ForegroundColor Yellow
        Write-Host "  BACKEND_NGROK_URL: null," -ForegroundColor Red
        Write-Host ""
        Write-Host "To:" -ForegroundColor Yellow
        Write-Host "  BACKEND_NGROK_URL: '$httpsUrl'," -ForegroundColor Green
        Write-Host ""
        
        Write-Host "Then restart your frontend (npm run dev)" -ForegroundColor Yellow
        Write-Host ""
        
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host "  Access URLs" -ForegroundColor Cyan
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Desktop Dashboard:" -ForegroundColor Yellow
        Write-Host "  http://localhost:5175" -ForegroundColor White
        Write-Host ""
        Write-Host "Mobile Reporter (same network):" -ForegroundColor Yellow
        $localIP = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi*" | Select-Object -First 1).IPAddress
        if ($localIP) {
            Write-Host "  http://$localIP:5175/reporter" -ForegroundColor White
        } else {
            Write-Host "  http://YOUR_IP:5175/reporter" -ForegroundColor White
        }
        Write-Host ""
        Write-Host "Backend API (from anywhere):" -ForegroundColor Yellow
        Write-Host "  $httpsUrl" -ForegroundColor White
        Write-Host ""
        
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "✅ Setup complete! Keep this terminal open." -ForegroundColor Green
        Write-Host "   Press Ctrl+C to stop ngrok tunnel" -ForegroundColor Gray
        Write-Host ""
        
        # Keep running
        Wait-Process -Id $ngrokProcess.Id
    }
} catch {
    Write-Host "⚠️  Could not auto-detect ngrok URL" -ForegroundColor Yellow
    Write-Host "   Visit: http://localhost:4040 to see tunnel details" -ForegroundColor White
    Write-Host ""
}
