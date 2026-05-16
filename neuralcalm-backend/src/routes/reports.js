import express from 'express';
import { body, param } from 'express-validator';
import * as reportsController from '../controllers/reportsController.js';
import { verifyToken, validateRequest } from '../middleware/auth.js';

const router = express.Router();

router.get('/monthly', verifyToken, reportsController.getCurrentMonthlyReport);
router.get('/monthly/:month', verifyToken, [param('month').matches(/^\d{4}-\d{2}$/).withMessage('Month must use YYYY-MM format.')], validateRequest, reportsController.getMonthlyReport);
router.post('/generate', verifyToken, reportsController.generateMonthlyReport);

export default router;
