import express from 'express';
import { body, param } from 'express-validator';
import * as realtimeController from '../controllers/realtimeController.js';
import { verifyToken, validateRequest } from '../middleware/auth.js';

const router = express.Router();

router.post('/start', verifyToken, realtimeController.startSession);
router.post('/process-audio', verifyToken, [body('audioBase64').notEmpty().withMessage('Audio data is required.')], validateRequest, realtimeController.processAudio);
router.post('/process-video', verifyToken, [body('videoFrameBase64').notEmpty().withMessage('Video frame data is required.')], validateRequest, realtimeController.processVideo);
router.get('/status', verifyToken, realtimeController.getStatus);
router.post('/stop', verifyToken, realtimeController.stopSession);
router.get('/trends/:days', verifyToken, [param('days').isInt({ min: 1, max: 90 }).withMessage('Days must be a valid integer.')], validateRequest, realtimeController.getTrends);

export default router;
