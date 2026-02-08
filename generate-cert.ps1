# Generate self-signed SSL certificate for CrisisNet 5G
Write-Host "Generating SSL certificate for HTTPS..." -ForegroundColor Cyan

# Create certs directory
$certsDir = ".\certs"
if (-not (Test-Path $certsDir)) {
    New-Item -ItemType Directory -Path $certsDir | Out-Null
}

# Get local IP address
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -like "192.168.*" -or $_.IPAddress -like "172.*" }).IPAddress | Select-Object -First 1

Write-Host "Your IP: $ipAddress" -ForegroundColor Green

# Generate certificate using OpenSSL (if available) or PowerShell
try {
    # Try OpenSSL first
    $opensslPath = Get-Command openssl -ErrorAction SilentlyContinue
    if ($opensslPath) {
        Write-Host "Using OpenSSL..." -ForegroundColor Yellow
        
        # Create config file
        $configContent = @"
[req]
default_bits = 2048
prompt = no
default_md = sha256
distinguished_name = dn
x509_extensions = v3_req

[dn]
C=IN
ST=Tamil Nadu
L=Chennai
O=CrisisNet 5G
CN=localhost

[v3_req]
subjectAltName = @alt_names

[alt_names]
DNS.1 = localhost
DNS.2 = *.local
IP.1 = 127.0.0.1
IP.2 = $ipAddress
"@
        
        $configContent | Out-File -FilePath ".\certs\cert.conf" -Encoding ASCII
        
        # Generate certificate
        & openssl req -x509 -newkey rsa:2048 -nodes -days 365 `
            -keyout ".\certs\key.pem" `
            -out ".\certs\cert.pem" `
            -config ".\certs\cert.conf"
        
        Write-Host "`n Certificate generated successfully!" -ForegroundColor Green
        Write-Host "Location: $certsDir" -ForegroundColor Cyan
    } else {
        throw "OpenSSL not found"
    }
} catch {
    Write-Host "OpenSSL not available. Using PowerShell method..." -ForegroundColor Yellow
    
    # Use PowerShell New-SelfSignedCertificate
    $cert = New-SelfSignedCertificate `
        -DnsName "localhost", $ipAddress `
        -CertStoreLocation "Cert:\CurrentUser\My" `
        -NotAfter (Get-Date).AddYears(1) `
        -KeyAlgorithm RSA `
        -KeyLength 2048
    
    # Export certificate
    $password = ConvertTo-SecureString -String "crisisnet" -Force -AsPlainText
    Export-PfxCertificate -Cert $cert -FilePath ".\certs\cert.pfx" -Password $password | Out-Null
    
    # Extract PEM files (requires OpenSSL, but provide instructions)
    Write-Host "`n Certificate created in Windows store" -ForegroundColor Green
    Write-Host "Certificate exported to: .\certs\cert.pfx (password: crisisnet)" -ForegroundColor Cyan
    Write-Host "`nTo use with Python/Node, install OpenSSL and convert:" -ForegroundColor Yellow
    Write-Host "  openssl pkcs12 -in certs\cert.pfx -nocerts -out certs\key.pem -nodes" -ForegroundColor Gray
    Write-Host "  openssl pkcs12 -in certs\cert.pfx -nokeys -out certs\cert.pem" -ForegroundColor Gray
}

Write-Host "`n=== Next Steps ===" -ForegroundColor Cyan
Write-Host "1. Install certificate (trust it in browser)" -ForegroundColor White
Write-Host "2. Update backend: uvicorn main:app --ssl-keyfile=..\certs\key.pem --ssl-certfile=..\certs\cert.pem --host 0.0.0.0 --port 8000" -ForegroundColor White
Write-Host "3. Update vite.config.js to enable HTTPS" -ForegroundColor White
Write-Host "4. Access: https://localhost:5177 and https://$ipAddress:5177" -ForegroundColor Green
