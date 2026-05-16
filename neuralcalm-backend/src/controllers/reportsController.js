import * as reportsModel from '../models/reportsModel.js';
import { successResponse, errorResponse } from '../utils/response.js';

const buildDailyData = (items) => {
  return items.reduce((acc, item) => {
    const day = item.day;
    acc[day] = acc[day] ? (acc[day] + (item.score ?? item.overall_score)) / 2 : item.score ?? item.overall_score;
    return acc;
  }, {});
};

export const getCurrentMonthlyReport = async (req, res, next) => {
  try {
    const month = new Date().toISOString().slice(0, 7);
    const report = await reportsModel.getMonthlyReport(req.user.id, month);
    if (!report) {
      return successResponse(res, { report: null, message: 'No report found for current month.' });
    }
    return successResponse(res, { report });
  } catch (error) {
    next(error);
  }
};

export const getMonthlyReport = async (req, res, next) => {
  try {
    const { month } = req.params;
    const report = await reportsModel.getMonthlyReport(req.user.id, month);
    if (!report) {
      return errorResponse(res, 'Month report not found.', 404);
    }
    return successResponse(res, { report });
  } catch (error) {
    next(error);
  }
};

export const generateMonthlyReport = async (req, res, next) => {
  try {
    const month = new Date().toISOString().slice(0, 7);
    const analyses = await reportsModel.getMonthAnalyses(req.user.id, month);
    const sessions = await reportsModel.getMonthSessions(req.user.id, month);

    if (analyses.length === 0 && sessions.length === 0) {
      return errorResponse(res, 'No activity data available for this month.', 404);
    }

    const avgStress = analyses.length ? analyses.reduce((sum, item) => sum + item.score, 0) / analyses.length : 0;
    const avgHeartRate = analyses.length ? analyses.reduce((sum, item) => sum + (item.heart_rate || 0), 0) / analyses.length : 0;
    const analysisCount = analyses.length;
    const improvementRate = Math.max(0, 20 - avgStress);
    const bestDay = analyses.length ? analyses.reduce((best, item) => (!best || item.score < best.score ? item : best), null)?.day : null;
    const worstDay = analyses.length ? analyses.reduce((worst, item) => (!worst || item.score > worst.score ? item : worst), null)?.day : null;
    const consistencyScore = Math.min(100, analyses.length * 5 + (sessions.length * 2));
    const dailyData = buildDailyData([...analyses, ...sessions]);

    await reportsModel.upsertMonthlyReport({
      userId: req.user.id,
      month,
      avgStress: Number(avgStress.toFixed(2)),
      avgHeartRate: Number(avgHeartRate.toFixed(2)),
      analysisCount,
      improvementRate: Number(improvementRate.toFixed(2)),
      bestDay,
      worstDay,
      consistencyScore: Number(consistencyScore.toFixed(2)),
      dailyData
    });

    const report = await reportsModel.getMonthlyReport(req.user.id, month);
    return successResponse(res, { report });
  } catch (error) {
    next(error);
  }
};
