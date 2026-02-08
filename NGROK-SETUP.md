# 🌐 Ngrok Setup for CrisisNet 5G

This guide helps you expose CrisisNet 5G to the internet using ngrok for global access.

## 📦 Prerequisites

1. **Install ngrok**:
   - Download: https://ngrok.com/download
   - Or use: `winget install ngrok` (Windows)
   - Or use: `choco install ngrok` (Chocolatey)

2. **Authenticate ngrok**:
   ```powershell
   ngrok authtoken YOUR_AUTH_TOKEN
   ```
   Get your token from: https://dashboard.ngrok.com/get-started/your-authtoken

## 🚀 Quick Setup

### Option 1: Free Tier (1 Tunnel) - Backend Only

Best for demos where mobile users are on same network as your PC.

**Terminal 1 - Start Backend:**
```powershell
cd backend
python -m uvicorn main:app --ssl-keyfile=../certs/key.pem --ssl-certfile=../certs/cert.pem --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 - Expose Backend:**
```powershell
.\start-ngrok-backend.ps1
```
Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

**Terminal 3 - Configure & Start Frontend:**
1. Edit `frontend/src/config.js`:
   ```javascript
   BACKEND_NGROK_URL: 'https://abc123.ngrok.io'  // Your ngrok URL
   ```
2. Start frontend:
   ```powershell
   cd frontend
   npm run dev
   ```

**Access:**
- Desktop: `http://localhost:5175`
- Mobile (same network): `http://YOUR_IP:5175`
- Reporter: `http://YOUR_IP:5175/reporter`

### Option 2: Paid Tier (Multiple Tunnels) - Full Global Access

Expose both frontend and backend for true anywhere access.

**Terminal 1 - Backend:**
```powershell
cd backend
python -m uvicorn main:app --ssl-keyfile=../certs/key.pem --ssl-certfile=../certs/cert.pem --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 - Backend Tunnel:**
```powershell
.\start-ngrok-backend.ps1
```
Note the backend URL (e.g., `https://abc123.ngrok.io`)

**Terminal 3 - Configure Frontend:**
Edit `frontend/src/config.js`:
```javascript
BACKEND_NGROK_URL: 'https://abc123.ngrok.io'  // Backend ngrok URL
```

**Terminal 4 - Start Frontend:**
```powershell
cd frontend
npm run dev
```

**Terminal 5 - Frontend Tunnel:**
```powershell
.\start-ngrok-frontend.ps1
```
Note the frontend URL (e.g., `https://xyz789.ngrok.io`)

**Access from anywhere:**
- Dashboard: `https://xyz789.ngrok.io`
- Mobile Reporter: `https://xyz789.ngrok.io/reporter`

## 📱 Mobile Reporter Access

### With Ngrok Frontend Tunnel:
```
https://your-frontend.ngrok.io/reporter
```

### With Local Network Only:
```
http://YOUR_PC_IP:5175/reporter
```

## 🔧 Configuration Files

### `frontend/src/config.js`
```javascript
const config = {
  // Set your backend ngrok URL here
  BACKEND_NGROK_URL: 'https://abc123.ngrok.io',
  
  // Optional: Set frontend ngrok URL
  FRONTEND_NGROK_URL: null,
};
```

## 📋 Helper Scripts

| Script | Purpose |
|--------|---------|
| `setup-ngrok.ps1` | Complete setup guide and instructions |
| `start-ngrok-backend.ps1` | Start backend tunnel on port 8000 |
| `start-ngrok-frontend.ps1` | Start frontend tunnel (auto-detects port) |

## 🎯 Common Use Cases

### 1. Hackathon Demo (Free Tier)
- Backend on ngrok
- Frontend on local network
- Share local network IP with judges

### 2. Mobile Testing (Free Tier)
- Backend on ngrok
- Frontend local
- Test mobile app from any location

### 3. Full Production Demo (Paid Tier)
- Both on ngrok
- Share single URL with anyone
- Works on any device, anywhere

## 🐛 Troubleshooting

### "ngrok not found"
Install ngrok and ensure it's in PATH.

### "tunnel session failed"
Authenticate with: `ngrok authtoken YOUR_TOKEN`

### "account limited to 1 agent session"
Free tier allows only 1 tunnel. Either:
- Use Option 1 (backend only)
- Upgrade to paid plan

### Frontend can't connect to backend
Check `frontend/src/config.js` has correct ngrok URL.

### HTTPS certificate errors
Ngrok provides valid HTTPS certificates automatically - trust them.

## 📊 Ngrok Dashboard

Monitor your tunnels at: https://dashboard.ngrok.com/

- See active connections
- View request logs
- Check tunnel status
- Monitor bandwidth usage

## 💡 Tips

1. **Stable URLs**: Ngrok free tier gives random URLs each time. Paid tier offers custom domains.

2. **Performance**: Ngrok adds slight latency (50-100ms). For local demos, use local network.

3. **Security**: Ngrok tunnels are public. Don't expose sensitive data without authentication.

4. **Debugging**: Use ngrok dashboard to see all HTTP requests in real-time.

5. **HTTPS**: Ngrok provides HTTPS by default - perfect for GPS on mobile!

## 🔗 Useful Links

- Ngrok Dashboard: https://dashboard.ngrok.com/
- Ngrok Docs: https://ngrok.com/docs
- Pricing: https://ngrok.com/pricing
- Status: https://status.ngrok.com/

---

**Need help?** Run `.\setup-ngrok.ps1` for detailed instructions!
