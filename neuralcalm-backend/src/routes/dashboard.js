import express from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', verifyToken, dashboardController.getStats);
router.get('/recent-activity', verifyToken, dashboardController.getRecentActivity);
router.get('/trends', verifyToken, dashboardController.getTrends);

export default router;
