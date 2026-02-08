# CrisisNet 5G - System Reset
Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "  CrisisNet 5G - System Reset  " -ForegroundColor Cyan
Write-Host "======================================`n" -ForegroundColor Cyan

Write-Host "This will:" -ForegroundColor Yellow
Write-Host "  - Stop all running servers" -ForegroundColor White
Write-Host "  - Clear all incidents" -ForegroundColor White
Write-Host "  - Free all resources" -ForegroundColor White
Write-Host "  - Restart with fresh state`n" -ForegroundColor White

$confirm = Read-Host "Continue? (y/n)"
if ($confirm -ne 'y') {
    Write-Host "Cancelled." -ForegroundColor Yellow
    exit 0
}

Write-Host "`n[1/4] Stopping servers..." -ForegroundColor Yellow

# Stop Python/Backend processes
$pythonProcesses = Get-Process -Name python -ErrorAction SilentlyContinue
if ($pythonProcesses) {
    Stop-Process -Name python -Force -ErrorAction SilentlyContinue
    Write-Host "       Stopped backend processes" -ForegroundColor Green
} else {
    Write-Host "       No backend processes running" -ForegroundColor Gray
}

# Stop Node/Frontend processes
$nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Stop-Process -Name node -Force -ErrorAction SilentlyContinue
    Write-Host "       Stopped frontend processes" -ForegroundColor Green
} else {
    Write-Host "       No frontend processes running" -ForegroundColor Gray
}

Start-Sleep -Seconds 2

Write-Host "`n[2/4] Clearing system data..." -ForegroundColor Yellow

# Check if backend is running and try API reset
$backendRunning = $false
try {
    $testResp = Invoke-WebRequest -Uri "http://localhost:8000/docs" -UseBasicParsing -TimeoutSec 1 -ErrorAction Stop
    $backendRunning = $true
} catch {
    $backendRunning = $false
}

if ($backendRunning) {
    Write-Host "       Calling reset API..." -ForegroundColor Gray
    try {
        $resetResp = Invoke-WebRequest -Uri "http://localhost:8000/system/reset" -Method POST -UseBasicParsing -TimeoutSec 3
        $resetData = $resetResp.Content | ConvertFrom-Json
        Write-Host "        " -NoNewline
        Write-Host "$($resetData.message)" -ForegroundColor Green
        Write-Host "        Resources freed: $($resetData.resources_freed)" -ForegroundColor Gray
        
        # Now stop the servers for a clean restart
        Write-Host "`n       Stopping servers for clean restart..." -ForegroundColor Gray
        Stop-Process -Name python -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 2
    } catch {
        Write-Host "       API reset failed, will restart servers" -ForegroundColor Yellow
    }
} else {
    Write-Host "       Servers stopped - data will be cleared on restart" -ForegroundColor Gray
}

Write-Host "`n[3/4] Starting backend..." -ForegroundColor Yellow
Write-Host "       Launching on 0.0.0.0:8000" -ForegroundColor Gray

# Start backend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\hp\OneDrive\Documents\CrisisNet 5G\backend'; Write-Host '=== Backend Server ===' -ForegroundColor Cyan; python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

Write-Host "       Backend starting..." -ForegroundColor Green
Start-Sleep -Seconds 5

# Wait for backend to be ready
Write-Host "       Waiting for backend to start..." -ForegroundColor Gray
$retries = 0
$maxRetries = 10
$backendReady = $false

while ($retries -lt $maxRetries -and -not $backendReady) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8000/docs" -UseBasicParsing -TimeoutSec 1 -ErrorAction Stop
        $backendReady = $true
        Write-Host "       Backend ready!" -ForegroundColor Green
    } catch {
        $retries++
        Start-Sleep -Seconds 1
        Write-Host "." -NoNewline -ForegroundColor Gray
    }
}

if (-not $backendReady) {
    Write-Host "`n       Backend startup timeout - check terminal window" -ForegroundColor Yellow
}

Write-Host "`n[4/4] Starting frontend..." -ForegroundColor Yellow
Write-Host "       Launching on 0.0.0.0:5173" -ForegroundColor Gray

# Start frontend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\hp\OneDrive\Documents\CrisisNet 5G\frontend'; Write-Host '=== Frontend Server ===' -ForegroundColor Cyan; npm run dev"

Write-Host "       Frontend starting..." -ForegroundColor Green

Start-Sleep -Seconds 3

Write-Host "`n======================================" -ForegroundColor Green
Write-Host "  System Reset Complete! " -ForegroundColor Green
Write-Host "======================================`n" -ForegroundColor Green

# Get IP
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { 
    $_.IPAddress -like "192.168.*" -or 
    $_.IPAddress -like "172.*" -or 
    $_.IPAddress -like "10.*" 
}).IPAddress | Select-Object -First 1

Write-Host "Fresh Start! All incidents cleared, all resources available.`n" -ForegroundColor Cyan

Write-Host "Access URLs:" -ForegroundColor Yellow
Write-Host "  Desktop - Judge Panel:  http://localhost:5173" -ForegroundColor White
Write-Host "  Desktop - Backend API:  http://localhost:8000/docs" -ForegroundColor White
Write-Host "  Mobile - Reporter:      http://${ipAddress}:5173/reporter" -ForegroundColor White

Write-Host "`nServers running in new windows:" -ForegroundColor Yellow
Write-Host "   Backend: Check PowerShell window" -ForegroundColor Gray
Write-Host "   Frontend: Check PowerShell window" -ForegroundColor Gray

Write-Host "`nWait 10-15 seconds for frontend to fully start..." -ForegroundColor Cyan
Write-Host "`n======================================`n" -ForegroundColor Cyan
