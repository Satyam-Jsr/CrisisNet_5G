# Start CrisisNet 5G Backend with HTTPS
Write-Host "`n=== CrisisNet 5G Backend (HTTPS Mode) ===" -ForegroundColor Cyan

# Check if certificates exist
if (-not (Test-Path ".\certs\key.pem") -or -not (Test-Path ".\certs\cert.pem")) {
    Write-Host "`n ERROR: SSL certificates not found!" -ForegroundColor Red
    Write-Host "  Please run: .\generate-cert.ps1" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host " SSL certificates found!" -ForegroundColor Green
Write-Host " Starting backend on https://0.0.0.0:8000" -ForegroundColor Yellow
Write-Host ""

cd backend
python -m uvicorn main:app --ssl-keyfile=..\certs\key.pem --ssl-certfile=..\certs\cert.pem --host 0.0.0.0 --port 8000 --reload
