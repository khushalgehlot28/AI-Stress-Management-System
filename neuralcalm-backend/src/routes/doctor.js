import express from 'express';
import { param } from 'express-validator';
import * as doctorController from '../controllers/doctorController.js';
import { verifyDoctor, validateRequest } from '../middleware/doctorAuth.js';

const router = express.Router();

router.get('/patients', verifyDoctor, doctorController.getPatients);
router.get('/patients/:id', verifyDoctor, [param('id').isInt().withMessage('Patient ID must be an integer.')], validateRequest, doctorController.getPatientById);
router.get('/dashboard-stats', verifyDoctor, doctorController.getDoctorDashboardStats);

export default router;
