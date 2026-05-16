import * as stressModel from '../models/stressModel.js';
import { successResponse, errorResponse } from '../utils/response.js';

const determineStressLevel = (score) => {
  if (score <= 3) return 'low';
  if (score <= 6) return 'moderate';
  return 'high';
};

const buildRecommendations = (score) => {
  if (score <= 3) {
    return ['Continue your current routine', 'Practice light breathing exercises'];
  }
  if (score <= 6) {
    return ['Take short breaks', 'Practice guided meditation', 'Review sleep habits'];
  }
  return ['Schedule time with a counselor', 'Avoid caffeine before bedtime', 'Practice mindfulness exercises'];
};

export const createAnalysis = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { score, notes, heartRate } = req.body;
    const stressLevel = determineStressLevel(score);
    const recommendations = buildRecommendations(score);
    const analysisId = await stressModel.saveAnalysis({ userId, score, stressLevel, notes, heartRate, recommendations });
    const analysis = await stressModel.getAnalysisById(analysisId, userId);
    return successResponse(res, { analysis });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.pageSize || 10);
    const history = await stressModel.getAnalysisHistory({ userId, page, pageSize });
    return successResponse(res, { history });
  } catch (error) {
    next(error);
  }
};

export const getAnalysisById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const analysis = await stressModel.getAnalysisById(Number(req.params.id), userId);
    if (!analysis) {
      return errorResponse(res, 'Analysis not found.', 404);
    }
    return successResponse(res, { analysis });
  } catch (error) {
    next(error);
  }
};
