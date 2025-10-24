import express from 'express';
import {aigeneratedques, askQuestion, doctors, getExercises, getLatestMarks, getMarksHistory, getProfile, getStreak, saveResult, saveStreak} from '../controllers/queryController.js';
import protectRoute from '../middlewares/protectRoute.js';
import { getAppointments, makeAppointment } from '../controllers/appointmentRoute.js';


const router = express.Router();


router.post("/questions",protectRoute,aigeneratedques);
router.post("/save",protectRoute,saveResult);
router.get("/getlatestmarks",protectRoute,getLatestMarks);
router.get("/getallmarks",protectRoute,getMarksHistory);

router.get('/alldocs',protectRoute,doctors)
router.post("/create", protectRoute,makeAppointment);
router.get("/view", protectRoute, getAppointments);
router.get("/exercises",protectRoute,getExercises);
router.get("/get-streak",protectRoute,getStreak);
router.get("/save-streaks",protectRoute,saveStreak);

router.get("/profile",protectRoute,getProfile);


export default router;