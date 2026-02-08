# CrisisNet 5G - HTTPS Setup Guide

## 🔒 Enable HTTPS for Mobile GPS Access

Mobile browsers require HTTPS to access GPS location. Follow these steps:

### Step 1: Generate SSL Certificate

```powershell
# Run the certificate generation script
.\generate-cert.ps1
```

This creates a self-signed certificate in the `certs` folder.

### Step 2: Trust the Certificate (Important!)

**On Windows (Your PC):**
1. Double-click `certs\cert.pem`
2. Click "Install Certificate"
3. Choose "Current User"
4. Select "Place all certificates in the following store"
5. Click "Browse" → Select "Trusted Root Certification Authorities"
6. Click "Next" → "Finish"

**On Mobile Device:**
1. Transfer `certs\cert.pem` to your phone
2. **Android**: Settings → Security → Install from storage
3. **iOS**: Open the file → Install Profile → Trust in Settings

### Step 3: Start Backend with HTTPS

```powershell
cd backend
python -m uvicorn main:app --ssl-keyfile=..\certs\key.pem --ssl-certfile=..\certs\cert.pem --host 0.0.0.0 --port 8000 --reload
```

### Step 4: Start Frontend with HTTPS

```powershell
cd frontend
npm run dev
```

The frontend will automatically detect SSL certificates and use HTTPS.

### Step 5: Access the Application

**Desktop:**
- Judge Panel: https://localhost:5173
- Backend API: https://localhost:8000/docs

**Mobile:**
- Get your IP: Run `ipconfig` and find "IPv4 Address" (e.g., 172.16.45.118)
- Reporter: https://YOUR_IP:5173/reporter
- Example: https://172.16.45.118:5173/reporter

### Important Notes:

⚠️ **Browser Warning**: You'll see "Your connection is not private"
- Click "Advanced" → "Proceed to localhost" (or your IP)
- This is normal for self-signed certificates

✅ **GPS Will Work**: Once HTTPS is enabled:
- "Get GPS" button will work on mobile
- No more security restrictions
- Location permission will be requested properly

🔧 **Troubleshooting**:
- If OpenSSL not found: Install from https://slproweb.com/products/Win32OpenSSL.html
- If ports busy: Stop existing servers first
- If certificate errors persist: Make sure you trusted the certificate

### Quick Start (After Setup):

```powershell
# Terminal 1 - Backend
cd backend
python -m uvicorn main:app --ssl-keyfile=..\certs\key.pem --ssl-certfile=..\certs\cert.pem --host 0.0.0.0 --port 8000 --reload

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Revert to HTTP (if needed):

1. Delete or rename the `certs` folder
2. Restart both servers
3. Vite will automatically use HTTP again
