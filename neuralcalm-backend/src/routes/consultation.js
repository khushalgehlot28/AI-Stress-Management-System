import express from 'express';
import { body, param } from 'express-validator';
import * as consultationController from '../controllers/consultationController.js';
import { verifyToken, validateRequest } from '../middleware/auth.js';

const router = express.Router();

router.get('/messages/:doctorId', verifyToken, [param('doctorId').isInt().withMessage('Doctor ID must be an integer.')], validateRequest, consultationController.getMessages);
router.post('/send', verifyToken, [body('doctorId').isInt().withMessage('Doctor ID is required.'), body('message').trim().notEmpty().withMessage('Message is required.' )], validateRequest, consultationController.sendMessage);
router.get('/doctors', verifyToken, consultationController.getDoctors);
router.get('/unread-count', verifyToken, consultationController.getUnreadCount);

export default router;
