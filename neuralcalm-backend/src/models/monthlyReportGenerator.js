import pool from '../config/database.js';
import * as reportsModel from './reportsModel.js';

const buildDailyDataFromDayAverages = (dayAverages) => {
  // dayAverages: [{ day: '2026-02-01', avg_stress_score, avg_stress_heart_rate } ...]
  return dayAverages.map((row) => ({
    day: Number(String(row.day).split('-')[2]),
    stress: Number(row.avg_stress_score ?? 0)
  }));
};

export const generateMonthlyReportForUser = async ({ userId, monthKey, monthMeta }) => {
  // monthMeta: { start, end, ym, ... }
  const { start, end } = monthMeta;

  // Stress analyses
  const [stressRows] = await pool.query(
    `SELECT
        DATE(created_at) AS day,
        AVG(score * 10) AS avg_stress_score,
        COUNT(*) AS stress_count
     FROM stress_analyses
     WHERE user_id = ? AND created_at >= ? AND created_at < ?
     GROUP BY DATE(created_at)` ,
    [userId, start, end]
  );

  const [stressFlatRows] = await pool.query(
    `SELECT score, DATE(created_at) AS day
     FROM stress_analyses
     WHERE user_id = ? AND created_at >= ? AND created_at < ?`,
    [userId, start, end]
  );

  const analysisCount = stressFlatRows.length;

  // Realtime sessions (for heart rate only)
  const [sessionRows] = await pool.query(
    `SELECT
        AVG(heart_rate) AS avg_heart_rate,
        COUNT(*) AS session_count
     FROM realtime_sessions
     WHERE user_id = ? AND started_at >= ? AND started_at < ?`,
    [userId, start, end]
  );

  const [[sessionAgg]] = sessionRows.length ? [sessionRows] : [[]];

  // Avg heart rate combined
  const [avgHeartRateRows] = await pool.query(
    `SELECT
        AVG(val) AS avg_heart_rate
     FROM (
        SELECT heart_rate AS val
        FROM stress_analyses
        WHERE user_id = ? AND created_at >= ? AND created_at < ? AND heart_rate IS NOT NULL

        UNION ALL

        SELECT heart_rate AS val
        FROM realtime_sessions
        WHERE user_id = ? AND started_at >= ? AND started_at < ? AND heart_rate IS NOT NULL
     ) t`,
    [userId, start, end, userId, start, end]
  );

  const avgStressAvg = stressRows.length
    ? stressFlatRows.reduce((s, r) => s + Number(r.score * 10), 0) / stressFlatRows.length
    : 0;

  const avgHeartRate = avgHeartRateRows[0]?.avg_heart_rate ?? 0;

  // best_day/worst_day by avg stress per day
  const best = stressRows.length
    ? stressRows.reduce((b, r) => (!b || Number(r.avg_stress_score) < Number(b.avg_stress_score) ? r : b), null)
    : null;
  const worst = stressRows.length
    ? stressRows.reduce((w, r) => (!w || Number(r.avg_stress_score) > Number(w.avg_stress_score) ? r : w), null)
    : null;

  const best_day = best ? String(best.day) : null;
  const worst_day = worst ? String(worst.day) : null;

  // consistency_score = (days_with_analyses / total_days_in_month) * 100
  const daysWithAnalyses = stressRows.length; // each group is a day with at least one stress analysis
  const totalDaysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const consistency_score = totalDaysInMonth ? (daysWithAnalyses / totalDaysInMonth) * 100 : 0;

  // improvement_rate: ((last month avg - this month avg)/ last month avg) * 100
  const lastMonthAvgStress = await reportsModel.getAvgStressForMonthByYM({ userId, ym: monthMeta.prevYm });
  const improvement_rate = lastMonthAvgStress ? ((lastMonthAvgStress - avgStressAvg) / lastMonthAvgStress) * 100 : 0;

  // daily_data: [{day:1, stress:45}, ...]
  const dailyData = buildDailyDataFromDayAverages(stressRows);

  // Make sure dailyData includes all days? spec says for each day of month.
  // We'll fill missing days with stress computed as 0.
  const daysMap = new Map(dailyData.map((d) => [d.day, d.stress]));
  const filled = [];
  for (let i = 1; i <= totalDaysInMonth; i++) {
    filled.push({ day: i, stress: Number(daysMap.get(i) ?? 0) });
  }

  return {
    avgStress: Number(avgStressAvg.toFixed(2)),
    avgHeartRate: Number(avgHeartRate.toFixed(2)),
    analysisCount,
    improvementRate: Number(improvement_rate.toFixed(2)),
    bestDay: best_day ? best_day : null,
    worstDay: worst_day ? worst_day : null,
    consistencyScore: Number(consistency_score.toFixed(2)),
    dailyData: filled
  };
};

