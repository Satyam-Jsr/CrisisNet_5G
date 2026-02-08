# CrisisNet 5G - Complete HTTPS Setup
Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "  CrisisNet 5G - HTTPS Setup Wizard  " -ForegroundColor Cyan
Write-Host "======================================`n" -ForegroundColor Cyan

# Step 1: Check for existing certificates
Write-Host "[1/4] Checking SSL certificates..." -ForegroundColor Yellow
if (Test-Path ".\certs\key.pem" -and Test-Path ".\certs\cert.pem") {
    Write-Host "       SSL certificates already exist!" -ForegroundColor Green
    $regenerate = Read-Host "`n  Regenerate certificates? (y/n)"
    if ($regenerate -eq 'y') {
        Remove-Item .\certs\* -Force -ErrorAction SilentlyContinue
        Write-Host "      Generating new certificates..." -ForegroundColor Yellow
        .\generate-cert.ps1
    }
} else {
    Write-Host "      No certificates found. Generating..." -ForegroundColor Yellow
    .\generate-cert.ps1
}

# Step 2: Trust certificate reminder
Write-Host "`n[2/4] Certificate Trust" -ForegroundColor Yellow
Write-Host "      " -NoNewline
Write-Host "IMPORTANT: " -ForegroundColor Red -NoNewline
Write-Host "You must trust the certificate!" -ForegroundColor White
Write-Host "`n      For desktop testing:" -ForegroundColor Cyan
Write-Host "        1. Double-click certs\cert.pem" -ForegroundColor Gray
Write-Host "        2. Install Certificate → Current User" -ForegroundColor Gray
Write-Host "        3. Place in 'Trusted Root Certification Authorities'" -ForegroundColor Gray
Write-Host "`n      For mobile testing:" -ForegroundColor Cyan
Write-Host "        1. Transfer certs\cert.pem to phone" -ForegroundColor Gray
Write-Host "        2. Android: Settings → Security → Install from storage" -ForegroundColor Gray
Write-Host "        3. iOS: Open file → Install Profile → Trust" -ForegroundColor Gray

$trusted = Read-Host "`n  Have you trusted the certificate? (y/n)"
if ($trusted -ne 'y') {
    Write-Host "`n      Please trust the certificate first, then run this script again." -ForegroundColor Yellow
    Write-Host "      Or see HTTPS-SETUP.md for detailed instructions." -ForegroundColor Gray
    exit 0
}

# Step 3: Check Python dependencies
Write-Host "`n[3/4] Checking Python environment..." -ForegroundColor Yellow
cd backend
$pythonCheck = python -c "import uvicorn, fastapi, websockets; print('ok')" 2>&1
if ($pythonCheck -like "*ok*") {
    Write-Host "       Python dependencies OK!" -ForegroundColor Green
} else {
    Write-Host "       Installing Python dependencies..." -ForegroundColor Yellow
    pip install -r requirements.txt
}
cd ..

# Step 4: Check Node dependencies
Write-Host "`n[4/4] Checking Node environment..." -ForegroundColor Yellow
cd frontend
if (Test-Path ".\node_modules") {
    Write-Host "       Node dependencies OK!" -ForegroundColor Green
} else {
    Write-Host "       Installing Node dependencies..." -ForegroundColor Yellow
    npm install
}
cd ..

# Get IP address
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -like "192.168.*" -or $_.IPAddress -like "172.*" -or $_.IPAddress -like "10.*" }).IPAddress | Select-Object -First 1

# Summary
Write-Host "`n======================================" -ForegroundColor Green
Write-Host "  Setup Complete! " -ForegroundColor Green
Write-Host "======================================`n" -ForegroundColor Green

Write-Host "Your system is now ready for HTTPS!" -ForegroundColor Cyan
Write-Host "`nAccess URLs:" -ForegroundColor Yellow
Write-Host "  Desktop - Judge Panel:  https://localhost:5173" -ForegroundColor White
Write-Host "  Desktop - Backend API:  https://localhost:8000/docs" -ForegroundColor White
Write-Host "  Mobile - Reporter:      https://${ipAddress}:5173/reporter" -ForegroundColor White

Write-Host "`nTo start the servers:" -ForegroundColor Yellow
Write-Host "  1. Open terminal → Run: .\start-backend-https.ps1" -ForegroundColor Cyan
Write-Host "  2. Open another terminal → Run: .\start-frontend-https.ps1" -ForegroundColor Cyan

Write-Host "`n Browser Security Warning:" -ForegroundColor Yellow
Write-Host "   You'll see 'Your connection is not private'" -ForegroundColor Gray
Write-Host "    Click 'Advanced' → 'Proceed to localhost'" -ForegroundColor Gray
Write-Host "    This is normal for self-signed certificates" -ForegroundColor Gray

Write-Host "`n Mobile GPS:" -ForegroundColor Yellow
Write-Host "    Now works! " -ForegroundColor Green -NoNewline
Write-Host "'Get GPS' button will request location permission" -ForegroundColor Gray

Write-Host "`n======================================`n" -ForegroundColor Cyan

$startNow = Read-Host "Start servers now? (y/n)"
if ($startNow -eq 'y') {
    Write-Host "`nStarting backend in 3 seconds..." -ForegroundColor Yellow
    Write-Host "Open another terminal and run: .\start-frontend-https.ps1" -ForegroundColor Cyan
    Start-Sleep -Seconds 3
    .\start-backend-https.ps1
}
