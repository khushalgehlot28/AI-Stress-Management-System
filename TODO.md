
# TODO
- [x] Rewrite `frontend/src/services/api.js` to fetch real Express backend (BASE_URL from env), remove mocks/timeout, and implement auth header + refresh+retry + accessToken in memory / refreshToken in localStorage.
- [x] Replace `frontend/src/context/AuthContext.jsx` to match required state/functions and mount refresh auto-login; persist only user and redirect doctors.
- [x] Run frontend build/dev to ensure imports compile
- [ ] Manual test login + protected request 401 refresh+retry.



