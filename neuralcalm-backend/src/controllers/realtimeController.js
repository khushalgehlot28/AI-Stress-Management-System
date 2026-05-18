import * as realtimeModel from '../models/realtimeModel.js';
import { successResponse, errorResponse } from '../utils/response.js';

const computeOverallScore = ({ heartRate, facialEmotion, voiceTone, skinTone, eyeContact }) => {
  let score = 0;
  score += facialEmotion === 'stressed' ? 1.5 : facialEmotion === 'anxious' ? 1.0 : 0.5;
  score += voiceTone === 'strained' ? 1.5 : voiceTone === 'uneven' ? 1.0 : 0.5;
  score += (1 - skinTone) * 2;
  score += (1 - eyeContact) * 2;
  if (heartRate) {
    score += heartRate > 80 ? 1 : 0;
  }
  return Math.max(0, Math.min(10, 10 - score));
};

const determineStressLevel = (score) => {
  if (score <= 3) return 'low';
  if (score <= 6) return 'moderate';
  return 'high';
};

export const startSession = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { heartRate, stressLevel } = req.body;
    const sessionId = await realtimeModel.createSession({ userId, heartRate, stressLevel });
    return successResponse(res, { sessionId });
  } catch (error) {
    next(error);
  }
};

export const processAudio = async (req, res, next) => {
  try {
    const audioBase64 = req.body.audioBase64;
    const voiceTone = audioBase64.length % 2 === 0 ? 'steady' : 'strained';
    const stressIndicator = voiceTone === 'strained' ? 'elevated' : 'stable';
    return successResponse(res, { voiceTone, stressIndicator });
  } catch (error) {
    next(error);
  }
};

export const processVideo = async (req, res, next) => {
  try {
    const videoFrameBase64 = req.body.videoFrameBase64;
    const facialEmotion = videoFrameBase64.length % 3 === 0 ? 'calm' : videoFrameBase64.length % 3 === 1 ? 'neutral' : 'anxious';
    const eyeContact = (videoFrameBase64.length % 50) / 50;
    const skinToneScore = 0.5 + ((videoFrameBase64.length % 50) / 100);
    return successResponse(res, { facialEmotion, eyeContact: Number(eyeContact.toFixed(2)), skinToneScore: Number(skinToneScore.toFixed(2)) });
  } catch (error) {
    next(error);
  }
};

export const getStatus = async (req, res, next) => {
  try {
    const session = await realtimeModel.getActiveSession(req.user.id);
    if (!session) {
      return errorResponse(res, 'No realtime session found for user.', 404);
    }
    return successResponse(res, { session });
  } catch (error) {
    next(error);
  }
};

export const stopSession = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const session = await realtimeModel.getActiveSession(userId);
    if (!session) {
      return errorResponse(res, 'No active session to stop.', 404);
    }

    const updates = {
      facial_emotion: session.facial_emotion || 'neutral',
      voice_tone: session.voice_tone || 'steady',
      skin_tone_score: session.skin_tone_score || 0.75,
      eye_contact_score: session.eye_contact_score || 0.75
    };
    const overallScore = computeOverallScore({
      heartRate: session.heart_rate,
      facialEmotion: updates.facial_emotion,
      voiceTone: updates.voice_tone,
      skinTone: updates.skin_tone_score,
      eyeContact: updates.eye_contact_score
    });
    updates.overall_score = Number(overallScore.toFixed(1));
    updates.duration_seconds = 300;
    await realtimeModel.updateSession({ sessionId: session.id, userId, updates });

    const updatedSession = await realtimeModel.getActiveSession(userId);
    return successResponse(res, { session: updatedSession });
  } catch (error) {
    next(error);
  }
};

export const getTrends = async (req, res, next) => {
  try {
    const days = Number(req.params.days);
    const trends = await realtimeModel.getTrends(req.user.id, days);
    return successResponse(res, { trends: trends.map((row) => ({ day: row.day, avgOverall: Number(row.avg_overall) })) });
  } catch (error) {
    next(error);
  }
};
