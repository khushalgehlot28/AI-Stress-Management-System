import express from 'express';
import { body, param } from 'express-validator';
import * as reportsController from '../controllers/reportsController.js';
import { verifyToken, validateRequest } from '../middleware/auth.js';

const router = express.Router();

router.get('/monthly', verifyToken, reportsController.getCurrentMonthlyReport);
// `month` should be "February 2026" (e.g., for cached row lookup).
router.get('/monthly/:month', verifyToken, [param('month').isString().withMessage('Month is required.')], validateRequest, reportsController.getMonthlyReport);

router.post('/generate', verifyToken, reportsController.generateMonthlyReport);

export default router;
