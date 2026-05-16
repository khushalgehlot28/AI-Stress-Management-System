import * as consultationModel from '../models/consultationModel.js';
import * as authModel from '../models/authModel.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const getMessages = async (req, res, next) => {
  try {
    const patientId = req.user.id;
    const doctorId = Number(req.params.doctorId);
    const messages = await consultationModel.getConversation(doctorId, patientId);
    await consultationModel.markMessagesRead(doctorId, patientId);
    return successResponse(res, { messages });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const patientId = req.user.id;
    const { doctorId, message } = req.body;
    const doctor = await authModel.getDoctorById(doctorId);
    if (!doctor) {
      return errorResponse(res, 'Doctor not found.', 404);
    }

    const messageId = await consultationModel.saveConsultationMessage({ doctorId, patientId, senderRole: 'patient', message });
    const io = req.app.get('io');
    const room = `consultation_${doctorId}_${patientId}`;
    io?.to(room).emit('receive_message', { doctorId, patientId, senderRole: 'patient', message, id: messageId, sent_at: new Date() });

    return successResponse(res, { message: 'Message sent successfully.' });
  } catch (error) {
    next(error);
  }
};

export const getDoctors = async (req, res, next) => {
  try {
    const doctors = await consultationModel.listVerifiedDoctors();
    return successResponse(res, { doctors });
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const count = await consultationModel.getUnreadCount(req.user.id);
    return successResponse(res, { unreadCount: count });
  } catch (error) {
    next(error);
  }
};
