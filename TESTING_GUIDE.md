# Full Auth Flow Testing Guide

## 🚀 System Status

| Component | Port | URL | Status |
|-----------|------|-----|--------|
| **Backend (FastAPI)** | 8001 | http://localhost:8001 | ✅ Running |
| **Frontend (Vite)** | 5173 | http://localhost:5173 | ✅ Running |
| **API Docs** | 8001 | http://localhost:8001/api/docs | ✅ Available |

---

## 📋 Test Scenarios

### Test 1: Signup Flow ✅
**Goal:** Create new user account

1. Open http://localhost:5173
2. Click "Sign Up" button
3. Fill in form:
   - **Name:** Test User
   - **Email:** testuser@example.com
   - **Password:** SecurePass123!
   - **Confirm Password:** SecurePass123!
4. Click "Create Account"
5. **Expected Result:** 
   - ✅ Redirects to `/patient-dashboard`
   - ✅ Token stored in localStorage
   - ✅ User info displayed (Welcome back, Test User)

**Check localStorage:**
```javascript
// Open browser DevTools (F12) → Console
localStorage.getItem('authToken')       // Should show token
localStorage.getItem('authUser')        // Should show user JSON
localStorage.getItem('tokenExpiry')     // Should show ISO date 60min from now
```

---

### Test 2: Login Flow ✅
**Goal:** Authenticate existing user

1. Open http://localhost:5173/login
2. Fill in:
   - **Email:** testuser@example.com
   - **Password:** SecurePass123!
3. Click "Login"
4. **Expected Result:**
   - ✅ Redirects to `/patient-dashboard`
   - ✅ Same localStorage tokens as signup
   - ✅ User info matches signup

---

### Test 3: Dashboard Data Fetch ✅
**Goal:** Verify dashboard loads real data from API

1. After logging in (or signup), you're on `/patient-dashboard`
2. **Expected Data Display:**
   - ✅ User name from profile
   - ✅ Email address
   - ✅ Stress level (0-10)
   - ✅ Stress level category (Low/Moderate/High)
   - ✅ Total analyses count
   - ✅ Average stress score
   - ✅ Member since date
   - ✅ Sparkline chart with stress trend

3. **Verify API Call:**
   - Open DevTools → Network tab
   - Should see GET request to `http://localhost:8001/dashboard/`
   - Response should include `{message, user, statistics}`

---

### Test 4: Stress Analysis Form ✅
**Goal:** Test form-based stress analysis and recommendations

1. From dashboard, click "🧘 Stress Analysis" button (or navigate to `/stress-analysis`)
2. **Fill Form:**
   - Drag slider to score: 7/10 (High stress)
   - Optional notes: "Work pressure and deadlines"
3. **Verify Real-time Indicator:**
   - Indicator should show "High Stress - Seek support" in red
4. Click "Get Analysis & Recommendations"
5. **Expected Results:**
   - ✅ Loading spinner shows "Analyzing..."
   - ✅ Results display with:
     * Stress level in large bold text (color matched)
     * Score: "7/10"
     * Timestamp of analysis
     * List of 5 personalized recommendations
6. **Action Buttons:**
   - ✅ "New Analysis" clears form
   - ✅ "Back to Dashboard" navigates to `/patient-dashboard`

---

### Test 5: Protected Routes & Auto-Redirect ✅
**Goal:** Verify unauthenticated users can't access protected pages

1. **Logout:** Click logout button in header
2. **Try Direct Access:**
   - Open http://localhost:5173/patient-dashboard
3. **Expected Result:**
   - ✅ Redirect to `/login`
   - ✅ Can't access protected routes without token
4. **Access Public Pages:**
   - http://localhost:5173/ (Landing page) → ✅ Works
   - http://localhost:5173/login → ✅ Works
   - http://localhost:5173/signup → ✅ Works

---

### Test 6: Token Persistence & Auto-Logout ✅
**Goal:** Verify tokens persist on page refresh and auto-logout works

**Part A: Token Persistence**
1. Login successfully
2. Verify localStorage has `authToken`, `authUser`, `tokenExpiry`
3. Refresh page (F5 or Ctrl+R)
4. **Expected:**
   - ✅ Stays logged in (no redirect to login)
   - ✅ Dashboard still loads
   - ✅ User info still visible

**Part B: Auto-Logout** (59-minute timeout)
1. Login and check token
2. Open DevTools → Console
3. Run this to check expiry:
   ```javascript
   const expiry = localStorage.getItem('tokenExpiry');
   const now = new Date();
   const expiryDate = new Date(expiry);
   console.log('Time until expiry (minutes):', (expiryDate - now) / 60000);
   ```
4. **Expected:** Should show ~59 minutes remaining
5. **Auto-logout happens when:**
   - Token expires (60 minutes from login)
   - User is redirected to `/login`
   - localStorage is cleared

---

### Test 7: Axios Interceptor (Bearer Token) ✅
**Goal:** Verify Authorization header is sent on all requests

1. Login successfully
2. Open DevTools → Network tab
3. Perform any action (refresh dashboard, etc.)
4. Check any API request:
   - Click on request in Network tab
   - Go to "Request Headers" tab
   - **Look for:**
     ```
     Authorization: Bearer <your-token-here>
     ```
5. **Expected:** All API requests include Bearer token

---

### Test 8: Error Handling ✅
**Goal:** Verify error messages display properly

**Test Case 1: Invalid Login**
1. Go to `/login`
2. Enter:
   - Email: `invalid@test.com`
   - Password: `wrongpassword`
3. Click Login
4. **Expected:** Red error message appears (from API)

**Test Case 2: Password Too Short**
1. Go to `/signup`
2. Enter password: `pass123` (7 characters)
3. **Expected:** Validation error "Minimum 8 characters..."

**Test Case 3: Passwords Don't Match**
1. Go to `/signup`
2. Password: `SecurePass123!`
3. Confirm: `DifferentPass123!`
4. **Expected:** Validation error "Passwords don't match"

---

## 🔍 API Endpoints Reference

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/auth/login` | User login |
| `POST` | `/auth/signup` | User registration |
| `GET` | `/auth/me` | Get current user |
| `POST` | `/auth/logout` | Logout user |
| `GET` | `/dashboard/` | Get dashboard stats |
| `GET` | `/profile/me` | Get user profile |
| `POST` | `/analyze/` | Analyze stress |

**Test API directly:**
```bash
# Signup
curl -X POST http://localhost:8001/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"SecurePass123!"}'

# Login
curl -X POST http://localhost:8001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"SecurePass123!"}'

# Get Dashboard (requires token)
curl -X GET http://localhost:8001/dashboard/ \
  -H "Authorization: Bearer <your-token>"
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Frontend stuck on loading** | Check backend is running: `http://localhost:8001/health` |
| **"CORS error" in console** | Backend CORS is configured for `http://localhost:5173` |
| **API returns 401** | Token expired or invalid. Logout and login again. |
| **Dashboard shows no data** | Check network requests in DevTools to see API response |
| **Stress analysis button disabled** | Form validation not passed. Check console for errors. |

---

## ✅ Full Flow Summary

```
SIGNUP
  ↓
LOGIN (if first time)
  ↓
DASHBOARD (real data from API)
  ↓
STRESS ANALYSIS (form submission, recommendations)
  ↓
LOGOUT
  ↓
REDIRECT TO LOGIN (protected routes blocked)
```

---

## 📊 Success Criteria

✅ All 8 tests pass
✅ No console errors
✅ All API calls successful (200-201 responses)
✅ localStorage correctly manages tokens
✅ Protected routes work
✅ Auto-logout after 59 minutes
✅ Real data displays from backend

---

Generated: Feb 12, 2026
