import express from 'express';
import { changeAppointment, getAllAppointments, getAppointmentCount } from '../controllers/doctorController.js';

const router = express.Router();


router.get("/:id/dashboard",getAppointmentCount);
router.get('/:id/appointments',getAllAppointments);
router.put('/:id/status',changeAppointment);

export default router;