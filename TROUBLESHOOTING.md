# Troubleshooting Name List Creation Error

## Steps to Fix the Issue

### 1. **Restart the Backend Server**
The new routes were added, so you need to restart the backend:

```bash
# Stop the current backend server (Ctrl+C)
# Then restart it:
cd backend
npm run dev
```

### 2. **Check Backend Console**
After restarting, you should see:
```
✅ MongoDB Connected
🚀 Server running on port 5000
```

### 3. **Verify the Route is Loaded**
Check the backend console when starting. The nameListRoutes should be imported and registered.

### 4. **Test the Name List Creation**
1. Open your browser and go to the application
2. Navigate to Enquiries page
3. Make sure you have an enquiry with status "Confirm"
4. Click "Create Name List" button
5. Select either "Domestic" or "International"
6. Fill in all required fields:
   - **For Domestic**: Name, Sex, Age, Date of Birth, Phone Number, Place
   - **For International**: Name, Sex, Age, Phone Number, Place, Remarks (optional)
7. Click "Submit Name List"

### 5. **Check Browser Console for Errors**
Open browser console (F12 or Ctrl+Shift+I) and look for:
- The data being sent (`Submitting name list data:`)
- The response received (`Response:`)
- Any error messages

### 6. **Common Error Messages and Solutions**

#### "Enquiry not found"
- The enquiry ID is invalid or doesn't exist
- Solution: Refresh the page and try again

#### "Name list already exists for this enquiry"
- You already created a name list for this enquiry
- Solution: Choose a different enquiry or delete the existing name list first

#### "Validation error"
- Missing required fields or invalid data
- Solution: Check all required fields are filled correctly
  - For Domestic: Date of Birth is required
  - Age must be a positive number
  - All text fields must not be empty

#### "Authorization error" or 401/403
- Your authentication token might have expired
- Solution: Log out and log in again

#### Network error or "Failed to fetch"
- Backend server is not running
- Solution: Start the backend server

### 7. **Manual Test of Backend API**
You can test the backend directly using curl or Postman:

```bash
# First, get your auth token by logging in
# Then test the name list creation:

curl -X POST http://localhost:5000/api/namelists \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "enquiryId": "ENQUIRY_ID_HERE",
    "type": "Domestic",
    "name": "Test User",
    "sex": "Male",
    "age": 30,
    "dateOfBirth": "1994-01-01",
    "phoneNumber": "1234567890",
    "place": "Test City"
  }'
```

### 8. **Check MongoDB Connection**
Make sure MongoDB is running and the connection string in `.env` is correct:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

### 9. **Enhanced Error Messages**
The code has been updated to show more detailed error messages:
- Frontend will show specific validation errors
- Backend logs will show the data being received and processed
- Check both browser console and backend console for detailed logs

## Still Having Issues?

If you're still experiencing errors:

1. **Check Backend Logs**: Look at the terminal where the backend is running
2. **Check Browser Console**: Open Developer Tools (F12) and check Console tab
3. **Verify Database**: Make sure you can see enquiries in the Enquiries page
4. **Check Enquiry Status**: Only enquiries with "Confirm" status will show "Create Name List" button
5. **Clear Browser Cache**: Sometimes old JavaScript files are cached

## Contact Support
If the issue persists, please provide:
- Error message from browser console
- Error message from backend console
- Screenshot of the form you're trying to submit

