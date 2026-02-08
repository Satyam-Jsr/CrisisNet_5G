# Start CrisisNet 5G Frontend with HTTPS
Write-Host "`n=== CrisisNet 5G Frontend (HTTPS Mode) ===" -ForegroundColor Cyan

# Check if certificates exist
if (-not (Test-Path ".\certs\key.pem") -or -not (Test-Path ".\certs\cert.pem")) {
    Write-Host "`n WARNING: SSL certificates not found!" -ForegroundColor Yellow
    Write-Host "  Frontend will start in HTTP mode" -ForegroundColor Yellow
    Write-Host "  To enable HTTPS, run: .\generate-cert.ps1" -ForegroundColor Gray
    Write-Host ""
} else {
    Write-Host " SSL certificates found!" -ForegroundColor Green
    Write-Host " Frontend will use HTTPS automatically" -ForegroundColor Yellow
    Write-Host ""
}

cd frontend
npm run dev
