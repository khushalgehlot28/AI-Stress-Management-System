# Performance Enhancement TODO
Breakdown of approved plan into logical steps. Progress tracked by strikethrough.

## Backend Optimizations (Priority 1)
- ~~[x] Create TODO.md~~
- ~~[x] Optimize `backend/routes/dashboard.py`: Replace Python loops with MongoDB aggregation pipelines for stats (avg/max/count/$date filters)~~
- ~~[x] Optimize `backend/routes/chat.py`: 
  - Upgrade to async OpenAI client (AsyncOpenAI)
  - Single regex replace multiple keyword `any()` loops
  - Regex/dict for suggestions
  - Add timeout/caching~~
- [ ] Add FastAPI caching (@cache) to dashboard/conversations endpoints

## Frontend Minor Tweaks (Priority 2)
- [ ] `frontend/src/pages/AiChat_enhanced.jsx`: Add React.memo + message virtualization (react-window if >50 msgs)
- [ ] `frontend/src/pages/PatientDashboard_enhanced.jsx`: Add useMemo to chart data

## Testing & Validation (Priority 3)
- [ ] Backend: Test endpoints w/ uvicorn reload, benchmark dashboard/chat response times
- [ ] Frontend: npm run dev, React DevTools profiler
- [ ] Load test: Add simple Artillery script for perf validation
- [ ] Update ENHANCEMENT_REPORT.md with before/after metrics
- [ ] ~~[x] attempt_completion~~

**Next step marked complete when checked.**

