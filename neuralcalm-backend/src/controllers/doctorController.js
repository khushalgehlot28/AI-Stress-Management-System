import * as doctorModel from '../models/doctorModel.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const getPatients = async (req, res, next) => {
  try {
    const patients = await doctorModel.getPatientsWithLatestStress();
    return successResponse(res, { patients });
  } catch (error) {
    next(error);
  }
};

export const getPatientById = async (req, res, next) => {
  try {
    const patientId = Number(req.params.id);
    const data = await doctorModel.getPatientById(patientId);
    if (!data.patient) {
      return errorResponse(res, 'Patient not found.', 404);
    }
    return successResponse(res, data);
  } catch (error) {
    next(error);
  }
};

export const getDoctorDashboardStats = async (req, res, next) => {
  try {
    const stats = await doctorModel.getDoctorDashboardStats();
    return successResponse(res, { stats });
  } catch (error) {
    next(error);
  }
};
