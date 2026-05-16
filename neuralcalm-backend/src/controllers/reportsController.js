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
    // month param is expected to be "February 2026"
    // If frontend still uses YYYY-MM, that route should be updated accordingly.
    const { month } = req.params;

    // 1) Check cached row
    const report = await reportsModel.getMonthlyReport(req.user.id, month);
    if (report) {
      return successResponse(res, { report });
    }

    // 2) Auto-generate
    const { getMonthNumbersForMonthKey, getPrevMonthKey } = await import('../utils/monthUtils.js');
    const { generateMonthlyReportForUser } = await import('../models/monthlyReportGenerator.js');

    const monthMeta = getMonthNumbersForMonthKey(month);

    // prev month in YYYY-MM for improvement_rate
    const prevMonthKey = getPrevMonthKey(month);
    const prevMeta = getMonthNumbersForMonthKey(prevMonthKey);
    const metaWithPrev = { ...monthMeta, prevYm: prevMeta.ym };

    const generated = await generateMonthlyReportForUser({
      userId: req.user.id,
      monthKey: month,
      monthMeta: metaWithPrev
    });

    await reportsModel.upsertMonthlyReport({
      userId: req.user.id,
      month,
      avgStress: generated.avgStress,
      avgHeartRate: generated.avgHeartRate,
      analysisCount: generated.analysisCount,
      improvementRate: generated.improvementRate,
      bestDay: generated.bestDay,
      worstDay: generated.worstDay,
      consistencyScore: generated.consistencyScore,
      dailyData: generated.dailyData
    });

    const newReport = await reportsModel.getMonthlyReport(req.user.id, month);
    return successResponse(res, { report: newReport });
  } catch (error) {
    next(error);
  }
};


export const generateMonthlyReport = async (req, res, next) => {
  // Backward-compatible endpoint (kept), but it now generates using the new spec.
  try {
    const month = new Date().toISOString().slice(0, 7);
    // If someone calls this endpoint, we treat `month` as YYYY-MM and convert to monthKey.
    const { getMonthKeyFromMonthIndex } = await import('../utils/monthUtils.js');
    const d = new Date(`${month}-01T00:00:00.000Z`);
    const monthKey = getMonthKeyFromMonthIndex(d.getUTCFullYear(), d.getUTCMonth());

    const { getMonthNumbersForMonthKey, getPrevMonthKey } = await import('../utils/monthUtils.js');
    const { generateMonthlyReportForUser } = await import('../models/monthlyReportGenerator.js');

    const monthMeta = getMonthNumbersForMonthKey(monthKey);
    const prevMonthKey = getPrevMonthKey(monthKey);
    const prevMeta = getMonthNumbersForMonthKey(prevMonthKey);
    const metaWithPrev = { ...monthMeta, prevYm: prevMeta.ym };

    const generated = await generateMonthlyReportForUser({
      userId: req.user.id,
      monthKey,
      monthMeta: metaWithPrev
    });

    await reportsModel.upsertMonthlyReport({
      userId: req.user.id,
      month: monthKey,
      avgStress: generated.avgStress,
      avgHeartRate: generated.avgHeartRate,
      analysisCount: generated.analysisCount,
      improvementRate: generated.improvementRate,
      bestDay: generated.bestDay,
      worstDay: generated.worstDay,
      consistencyScore: generated.consistencyScore,
      dailyData: generated.dailyData
    });

    const report = await reportsModel.getMonthlyReport(req.user.id, monthKey);
    return successResponse(res, { report });
  } catch (error) {
    next(error);
  }
};

