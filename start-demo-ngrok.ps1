# CrisisNet 5G - Presentation Demo with Ngrok
# This script sets up global access for hackathon presentation

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   CrisisNet 5G - Global Demo Setup" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Step 1: Check if backend is running
Write-Host "[1/5] Checking backend status..." -ForegroundColor Yellow
try {
    $backend = Invoke-WebRequest -Uri "http://localhost:8000" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
    Write-Host "  ✓ Backend is running on port 8000" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Backend NOT running!" -ForegroundColor Red
    Write-Host "  Please start backend first:" -ForegroundColor Yellow
    Write-Host "    cd backend" -ForegroundColor Gray
    Write-Host "    python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload`n" -ForegroundColor Gray
    exit 1
}

# Step 2: Start ngrok tunnel
Write-Host "`n[2/5] Starting ngrok tunnel..." -ForegroundColor Yellow
Write-Host "  This will expose your backend globally" -ForegroundColor Gray

# Kill any existing ngrok processes
Get-Process ngrok -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

# Start ngrok in background
Start-Process -FilePath "ngrok" -ArgumentList "http 8000" -WindowStyle Normal

# Wait for ngrok to start
Write-Host "  Waiting for ngrok to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 4

# Step 3: Get ngrok URL
Write-Host "`n[3/5] Retrieving ngrok URL..." -ForegroundColor Yellow
try {
    $ngrokApi = Invoke-RestMethod -Uri "http://127.0.0.1:4040/api/tunnels" -TimeoutSec 5
    $publicUrl = $ngrokApi.tunnels[0].public_url
    
    if ($publicUrl -like "http://*") {
        # Get the HTTPS URL
        $publicUrl = $ngrokApi.tunnels | Where-Object { $_.proto -eq "https" } | Select-Object -First 1 -ExpandProperty public_url
    }
    
    Write-Host "  ✓ Ngrok URL: $publicUrl" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Could not retrieve ngrok URL" -ForegroundColor Red
    Write-Host "  Please check ngrok dashboard at http://127.0.0.1:4040" -ForegroundColor Yellow
    exit 1
}

# Step 4: Update frontend config
Write-Host "`n[4/5] Updating frontend configuration..." -ForegroundColor Yellow

# Check if config.js exists, if not create it
$configPath = "frontend\src\config.js"
if (Test-Path $configPath) {
    # Update existing config
    $config = Get-Content $configPath -Raw
    $config = $config -replace "BACKEND_NGROK_URL: '.*'", "BACKEND_NGROK_URL: '$publicUrl'"
    $config | Set-Content $configPath -NoNewline
    Write-Host "  ✓ Updated existing config.js" -ForegroundColor Green
} else {
    # Create new config
    $newConfig = @"
// CrisisNet 5G Configuration
export const config = {
  // Ngrok backend URL (updated automatically)
  BACKEND_NGROK_URL: '$publicUrl',
  
  // Local backend URL (fallback)
  BACKEND_LOCAL_URL: 'http://localhost:8000',
  
  // Use ngrok for global access
  USE_NGROK: true,
};
"@
    $newConfig | Set-Content $configPath
    Write-Host "  ✓ Created new config.js" -ForegroundColor Green
}

# Step 5: Display access information
Write-Host "`n[5/5] Setup Complete!" -ForegroundColor Green
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   🌍 GLOBAL ACCESS ENABLED" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "📡 Backend URL (Share This):" -ForegroundColor Yellow
Write-Host "   $publicUrl`n" -ForegroundColor White

Write-Host "🖥️  Local Dashboard:" -ForegroundColor Yellow
Write-Host "   http://localhost:5175`n" -ForegroundColor White

Write-Host "📱 Mobile Reporter (Local Network):" -ForegroundColor Yellow
Write-Host "   http://172.16.45.118:5175/reporter`n" -ForegroundColor White

Write-Host "🌐 Ngrok Dashboard (Monitor Requests):" -ForegroundColor Yellow
Write-Host "   http://127.0.0.1:4040`n" -ForegroundColor White

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   ⚠️  IMPORTANT NOTES" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "1. This URL is public and accessible worldwide" -ForegroundColor Yellow
Write-Host "2. Free tier limits: 2-hour session, then restart" -ForegroundColor Yellow
Write-Host "3. URL changes when you restart ngrok" -ForegroundColor Yellow
Write-Host "4. To restart: Run this script again`n" -ForegroundColor Yellow

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   📋 FOR PRESENTATION" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "✓ Share backend URL with judges/viewers" -ForegroundColor Green
Write-Host "✓ They can access: $publicUrl/docs" -ForegroundColor Green
Write-Host "✓ Monitor live requests at: http://127.0.0.1:4040" -ForegroundColor Green
Write-Host "✓ If session expires during demo: Re-run this script`n" -ForegroundColor Green

Write-Host "🚀 Ready for global demo! Press any key to exit..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
