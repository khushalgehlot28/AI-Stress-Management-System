# TODO - Monthly report generation

- [ ] Implement `getMonthlyReport` logic in `neuralcalm-backend/src/controllers/reportsController.js`:
  - [ ] Check cached `monthly_reports` row for user+month ("February 2026" format)
  - [ ] If missing, compute metrics by querying `stress_analyses` and `realtime_sessions` for that month
  - [ ] Compute: avg_stress, avg_heart_rate (combined), analysis_count, improvement_rate vs last month, best_day/worst_day, consistency_score, daily_data
  - [ ] Insert via model upsert/insert and return report
- [ ] Extend `neuralcalm-backend/src/models/reportsModel.js` with helpers to:
  - [ ] Get monthly stress analyses and realtime sessions aggregated by day
  - [ ] Get last month avg stress needed for improvement_rate
  - [ ] Get active users list (for cron)
- [ ] Add `node-cron` dependency and cron job in `neuralcalm-backend/server.js`:
  - [ ] Run at 00:05 on 1st of each month
  - [ ] For each active user, generate previous month's report
  - [ ] Log: "Monthly reports generated for X users"
- [ ] Add required month formatting utilities ("February 2026") consistently between controller/model/cron.
- [ ] Run backend tests / start server to validate.

