import express from 'express';
import { addDoctor, completeProfile, forgotpass, getMe, login, logout } from '../controllers/authControllers.js';
import protectRoute from '../middlewares/protectRoute.js';



const router = express.Router();

router.post('/register',completeProfile);
router.post('/login',login);
router.get('/logout',logout);
router.get('/me',protectRoute,getMe);

router.post("/add",addDoctor);

router.post('/forgotpass',forgotpass);



export default router;