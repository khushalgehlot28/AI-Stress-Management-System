import express from 'express';
import { body } from 'express-validator';
import * as aiController from '../controllers/aiChatController.js';
import { verifyToken, validateRequest } from '../middleware/auth.js';

const router = express.Router();

router.get('/history', verifyToken, aiController.getChatHistory);
router.post('/message', verifyToken, [body('message').trim().notEmpty().withMessage('Message content is required.')], validateRequest, aiController.sendMessage);

export default router;
