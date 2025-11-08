# Quick Fix for "is not valid JSON" Error

## The Problem
The backend server was started BEFORE the new nameLists routes were added, so it doesn't know about the `/api/namelists` endpoint. When you try to access it, you get an HTML 404 page instead of JSON, causing the error:

```
Error creating name list: Unexpected token '<', "<!DOCTYPE "... is not valid JSON
```

## Solution: Restart the Backend Server

### **Option 1: Use the Restart Script (Easiest)**

1. Double-click the `restart-backend.bat` file in the project root
2. This will stop all Node processes and restart the backend
3. Wait for the message: `🚀 Server running on port 5000`

### **Option 2: Manual Restart**

#### Step 1: Stop the Backend
1. Go to the terminal/command prompt where the backend is running
2. Press `Ctrl + C` to stop the server

#### Step 2: Start the Backend
```bash
cd backend
npm run dev
```

#### Step 3: Verify the Server Started
You should see:
```
✅ MongoDB Connected
🚀 Server running on port 5000
```

### **Option 3: Kill All Node Processes and Restart**

If you can't find the backend terminal:

```bash
# Stop all Node processes
taskkill /F /IM node.exe /T

# Navigate to backend
cd backend

# Start the server
npm run dev
```

## After Restarting

1. **Refresh your browser** (F5)
2. Go to the **Enquiries** page
3. Find an enquiry with **"Confirm"** status
4. Click **"Create Name List"**
5. Select type and fill the form
6. Submit

You should now see:
- ✅ "Name list created successfully! Status changed to Booked."
- The enquiry row should turn **green**
- The button should show "Name List Created" and be disabled

## Verify the Routes Are Loaded

After restarting, you can verify the routes are working by opening in browser:
- http://localhost:5000/api/health (should show JSON)

Or test the namelists endpoint (requires authentication):
```bash
# This will give 401 Unauthorized (expected), but it proves the route exists
curl http://localhost:5000/api/namelists
```

If it returns HTML with "Cannot GET /api/namelists", the routes still aren't loaded - restart again.

## Still Not Working?

1. Check the backend console for any error messages
2. Make sure you're in the correct directory
3. Verify `backend/routes/nameLists.js` exists
4. Check `backend/server.js` has the import on line 12 and route on line 32
5. Try clearing npm cache: `npm cache clean --force`

## Quick Checklist

- [ ] Backend server restarted
- [ ] MongoDB is connected
- [ ] Frontend is running
- [ ] Browser refreshed
- [ ] Testing with a "Confirm" status enquiry
- [ ] All form fields filled correctly

