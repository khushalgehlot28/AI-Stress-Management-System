import express from 'express';
import { body, param, query } from 'express-validator';
import * as stressController from '../controllers/stressController.js';
import { verifyToken, validateRequest } from '../middleware/auth.js';

const router = express.Router();

router.post(
  '/analyze',
  verifyToken,
  [
    body('score').isInt({ min: 0, max: 10 }).withMessage('Score must be between 0 and 10.'),
    body('notes').optional().isString(),
    body('heartRate').optional().isInt({ min: 30, max: 220 }).withMessage('Heart rate must be a valid number.')
  ],
  validateRequest,
  stressController.createAnalysis
);

router.get('/history', verifyToken, stressController.getHistory);
router.get('/:id', verifyToken, [param('id').isInt().withMessage('Analysis id must be an integer.')], validateRequest, stressController.getAnalysisById);

export default router;
