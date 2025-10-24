import express from "express";
import adminProtect from "../middlewares/adminProtect.js";
import { adminDashboard, appointmentStatus, collegeSummary, deleteAppointment, deleteDoctors, deleteStudent, departmentSummary, departmentWise, getProfile, logout, studentDept } from "../controllers/adminControllers.js";


const router = express.Router();


router.get("/me", adminProtect, (req, res) => {
 
  res.json({ id: req.admin.userId ?? "admin", role: "admin" });
});

router.get("/dashboard", adminProtect,adminDashboard)
router.patch("/appointments/:id/status", adminProtect, appointmentStatus);

// DELETE student
router.delete("/students/:id", adminProtect, deleteStudent);

// DELETE doctor
router.delete("/doctors/:id", adminProtect, deleteDoctors);

router.delete("/appointment/:id",adminProtect,deleteAppointment)

router.get("/logout",logout);


router.get('/department-summary',adminProtect,departmentSummary);

router.get('/college-trends',adminProtect,collegeSummary);

router.post('/department-base',adminProtect,departmentWise);

router.post('/department-student',adminProtect,studentDept);


router.get('/profile/:id',adminProtect,getProfile);


export default router;