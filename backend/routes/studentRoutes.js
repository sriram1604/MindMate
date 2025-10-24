import express from "express";
import { checkIfTrained, getAssignedStudents, getMessages, getOnlineTrainedStudents, sendMessage } from "../controllers/studentController.js";
import protectRoute from "../middlewares/protectRoute.js";

const router = express.Router();

// Get all online trained students
router.get("/online-trained", protectRoute, getOnlineTrainedStudents);
router.post("/send-message", protectRoute, sendMessage);
router.get("/get-messages", protectRoute, getMessages);
router.get('/assigned', protectRoute, getAssignedStudents);
router.get("/check-trained", protectRoute, checkIfTrained);

export default router;