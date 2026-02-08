# 📱 Mobile Access Guide for CrisisNet 5G

## Quick Setup (No HTTPS needed for demo!)

### Step 1: Get Your Computer's IP Address

```powershell
# Run this command:
ipconfig

# Look for "IPv4 Address" under your WiFi/Ethernet adapter
# Example: 172.16.45.118 or 192.168.x.x
```

### Step 2: Make Sure Both Are Running

**Terminal 1 - Backend:**
```powershell
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

### Step 3: Connect Your Mobile

**Requirements:**
- ✅ Mobile and laptop on **same WiFi network**
- ✅ Firewall allows connections (Windows may ask - click "Allow")

**Access URL:**
```
http://YOUR_IP:5173/reporter
Example: http://172.16.45.118:5173/reporter
```

## ⚠️ Troubleshooting Mobile Issues

### Issue 1: "Site can't be reached" / "Connection failed"

**Fixes:**
1. **Check same WiFi:** Both devices must be on same network
2. **Disable Windows Firewall** (temporarily):
   - Settings → Windows Security → Firewall → Turn off
3. **Check IP address:** Run `ipconfig` again (IP might change)
4. **Restart servers:** Stop both terminals (Ctrl+C) and restart

### Issue 2: Page loads but can't scroll

**Fixed!** ✅ The page scroll issue has been resolved. Refresh the page.

### Issue 3: Location blocked / GPS not working

**Solutions:**
- **Option A (Easiest):** Click "🗺️ Test Location" button (works instantly!)
- **Option B:** Use HTTPS (see HTTPS-SETUP.md - more complex)
- **Option C:** Manual entry - type coordinates in the form

### Issue 4: "Network error" when submitting

**Check:**
1. Backend is running (should see activity in terminal)
2. Backend URL in terminal should show: `0.0.0.0:8000` (not just `127.0.0.1`)
3. Try accessing: `http://YOUR_IP:8000/docs` from mobile (should see API docs)

## Testing Connection

**From your mobile browser, visit:**
```
http://YOUR_IP:8000/docs
```

If you see the FastAPI docs page = ✅ Backend connected!
Then visit:
```
http://YOUR_IP:5173/reporter
```

## Quick Demo Flow

1. Open reporter on mobile: `http://YOUR_IP:5173/reporter`
2. Click "🗺️ Test Location" button (instant!)
3. Select incident type: Fire / Medical / Accident / Other
4. Slide severity: Low → Critical
5. Add description
6. Click "🚨 Report Emergency"
7. Check judge panel on laptop to see it appear!

## Windows Firewall Rules (if needed)

```powershell
# Allow port 8000 (Backend)
netsh advfirewall firewall add rule name="CrisisNet Backend" dir=in action=allow protocol=TCP localport=8000

# Allow port 5173 (Frontend)
netsh advfirewall firewall add rule name="CrisisNet Frontend" dir=in action=allow protocol=TCP localport=5173
```

## Still Not Working?

1. **Check frontend terminal** - should show:
   ```
   Local:   http://localhost:5173/
   Network: http://YOUR_IP:5173/
   ```

2. **Check backend terminal** - should show:
   ```
   Uvicorn running on http://0.0.0.0:8000
   ```

3. **Ping test from mobile:**
   - Open mobile browser
   - Visit: `http://YOUR_IP:8000/docs`
   - Should see API documentation

4. **Restart everything:**
   - Stop both terminals (Ctrl+C)
   - Close both terminal windows
   - Open fresh terminals
   - Start backend first, then frontend

## Notes

- 📱 **Test Location button is perfect for demos** - no GPS needed!
- 🔒 **GPS requires HTTPS** - only needed if you want real GPS on mobile
- 🌐 **Same WiFi required** - both devices must be on same network
- 🔥 **Firewall may block** - Windows will prompt, click "Allow"

## Success Indicators

✅ Backend terminal shows: "Connected" when mobile accesses
✅ Mobile page loads fully with red header
✅ Test Location button shows coordinates instantly
✅ Submission shows "✅ Report submitted successfully!"
✅ Judge panel on laptop shows new incident
