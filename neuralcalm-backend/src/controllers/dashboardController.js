import * as dashboardModel from '../models/dashboardModel.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [latestAnalysis, latestSession, weeklyTrend, sessionsCompleted] = await Promise.all([
      dashboardModel.getLatestAnalysis(userId),
      dashboardModel.getLatestSession(userId),
      dashboardModel.getWeeklyTrend(userId),
      dashboardModel.getSessionsCompleted(userId)
    ]);

    return successResponse(res, {
      stressLevel: latestAnalysis?.stress_level || null,
      heartRate: latestAnalysis?.heart_rate || latestSession?.heart_rate || null,
      weeklyTrend: weeklyTrend.map((row) => ({ day: row.day, avgScore: Number(row.avg_score) })),
      sessionsCompleted,
      lastAnalysis: latestAnalysis || null
    });
  } catch (error) {
    next(error);
  }
};

export const getRecentActivity = async (req, res, next) => {
  try {
    const activity = await dashboardModel.getRecentActivity(req.user.id);
    return successResponse(res, { recentActivity: activity });
  } catch (error) {
    next(error);
  }
};

export const getTrends = async (req, res, next) => {
  try {
    const trendData = await dashboardModel.getTrendData(req.user.id);
    return successResponse(res, { trends: trendData.map((row) => ({ day: row.day, avgStress: Number(row.avg_stress) })) });
  } catch (error) {
    next(error);
  }
};
