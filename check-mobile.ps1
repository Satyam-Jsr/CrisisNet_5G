# Mobile Connection Diagnostic Tool
Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "  CrisisNet 5G - Mobile Diagnostics  " -ForegroundColor Cyan
Write-Host "======================================`n" -ForegroundColor Cyan

# Get IP Address
Write-Host "[1/5] Finding your IP address..." -ForegroundColor Yellow
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { 
    $_.IPAddress -like "192.168.*" -or 
    $_.IPAddress -like "172.*" -or 
    $_.IPAddress -like "10.*" 
}).IPAddress | Select-Object -First 1

if ($ipAddress) {
    Write-Host "       Your IP: " -NoNewline -ForegroundColor White
    Write-Host "$ipAddress" -ForegroundColor Green
} else {
    Write-Host "       ERROR: No network IP found!" -ForegroundColor Red
    Write-Host "       Make sure you're connected to WiFi" -ForegroundColor Yellow
    exit 1
}

# Check Backend
Write-Host "`n[2/5] Checking backend server..." -ForegroundColor Yellow
try {
    $backendResp = Invoke-WebRequest -Uri "http://localhost:8000/incidents" -UseBasicParsing -TimeoutSec 2
    Write-Host "        Backend: " -NoNewline -ForegroundColor White
    Write-Host "RUNNING " -ForegroundColor Green -NoNewline
    Write-Host "(Status $($backendResp.StatusCode))" -ForegroundColor Gray
} catch {
    Write-Host "        Backend: " -NoNewline -ForegroundColor White
    Write-Host "NOT RUNNING" -ForegroundColor Red
    Write-Host "       Start with: cd backend; python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload" -ForegroundColor Yellow
}

# Check Frontend
Write-Host "`n[3/5] Checking frontend server..." -ForegroundColor Yellow
try {
    $frontendResp = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 2
    Write-Host "        Frontend: " -NoNewline -ForegroundColor White
    Write-Host "RUNNING " -ForegroundColor Green -NoNewline
    Write-Host "(Status $($frontendResp.StatusCode))" -ForegroundColor Gray
} catch {
    Write-Host "        Frontend: " -NoNewline -ForegroundColor White
    Write-Host "NOT RUNNING" -ForegroundColor Red
    Write-Host "       Start with: cd frontend; npm run dev" -ForegroundColor Yellow
}

# Check Firewall
Write-Host "`n[4/5] Checking Windows Firewall..." -ForegroundColor Yellow
$firewallEnabled = (Get-NetFirewallProfile -Profile Domain,Public,Private | Where-Object { $_.Enabled -eq $true }).Count
if ($firewallEnabled -gt 0) {
    Write-Host "        Firewall: " -NoNewline -ForegroundColor White
    Write-Host "ENABLED " -ForegroundColor Yellow -NoNewline
    Write-Host "(may block mobile connections)" -ForegroundColor Gray
    
    # Check if rules exist
    $backendRule = Get-NetFirewallRule -DisplayName "CrisisNet Backend" -ErrorAction SilentlyContinue
    $frontendRule = Get-NetFirewallRule -DisplayName "CrisisNet Frontend" -ErrorAction SilentlyContinue
    
    if (-not $backendRule -or -not $frontendRule) {
        Write-Host "`n        Add firewall rules? (y/n): " -NoNewline -ForegroundColor Cyan
        $addRules = Read-Host
        if ($addRules -eq 'y') {
            Write-Host "       Adding firewall rules..." -ForegroundColor Yellow
            New-NetFirewallRule -DisplayName "CrisisNet Backend" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow -ErrorAction SilentlyContinue | Out-Null
            New-NetFirewallRule -DisplayName "CrisisNet Frontend" -Direction Inbound -Protocol TCP -LocalPort 5173 -Action Allow -ErrorAction SilentlyContinue | Out-Null
            Write-Host "        Firewall rules added!" -ForegroundColor Green
        }
    } else {
        Write-Host "        Rules: " -NoNewline -ForegroundColor White
        Write-Host "CONFIGURED" -ForegroundColor Green
    }
} else {
    Write-Host "        Firewall: " -NoNewline -ForegroundColor White
    Write-Host "DISABLED" -ForegroundColor Green
}

# Network Test
Write-Host "`n[5/5] Testing network accessibility..." -ForegroundColor Yellow
try {
    $networkTest = Invoke-WebRequest -Uri "http://${ipAddress}:8000/incidents" -UseBasicParsing -TimeoutSec 3
    Write-Host "        Network: " -NoNewline -ForegroundColor White
    Write-Host "ACCESSIBLE " -ForegroundColor Green -NoNewline
    Write-Host "from $ipAddress" -ForegroundColor Gray
} catch {
    Write-Host "        Network: " -NoNewline -ForegroundColor White
    Write-Host "BLOCKED" -ForegroundColor Red
    Write-Host "       Backend might not be listening on 0.0.0.0" -ForegroundColor Yellow
}

# Summary
Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "  Mobile Access URLs" -ForegroundColor Cyan
Write-Host "======================================`n" -ForegroundColor Cyan

Write-Host "Open these URLs on your mobile phone:`n" -ForegroundColor White

Write-Host " Reporter (Main):" -ForegroundColor Yellow
Write-Host "    http://$ipAddress:5173/reporter" -ForegroundColor Green

Write-Host "`n Backend API:" -ForegroundColor Yellow
Write-Host "    http://$ipAddress:8000/docs" -ForegroundColor Green

Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "  Quick Tips" -ForegroundColor Cyan
Write-Host "======================================`n" -ForegroundColor Cyan

Write-Host " Make sure:" -ForegroundColor Yellow
Write-Host "   1. Mobile and laptop on SAME WiFi network" -ForegroundColor White
Write-Host "   2. Backend started with: --host 0.0.0.0" -ForegroundColor White
Write-Host "   3. Use 'Test Location' button (GPS requires HTTPS)" -ForegroundColor White

Write-Host "`n Page won't scroll? " -ForegroundColor Yellow -NoNewline
Write-Host "Refresh the page (fixed!)" -ForegroundColor Green

Write-Host "`n Still not working?" -ForegroundColor Yellow
Write-Host "   - Temporarily disable Windows Firewall" -ForegroundColor Gray
Write-Host "   - Restart both servers" -ForegroundColor Gray
Write-Host "   - Check mobile WiFi (must be same as laptop)" -ForegroundColor Gray

Write-Host "`n======================================`n" -ForegroundColor Cyan
