import express from "express";
import dotenv  from "dotenv";
import { chatWithBot, createBot, getBot, updateBot } from "../controllers/aibotController.js";
import protectRoute from "../middlewares/protectRoute.js";


dotenv.config();


const router = express.Router();



router.get("/",protectRoute,getBot);
router.post("/create",protectRoute,createBot);
router.put("/update",protectRoute,updateBot);
router.post("/chat",protectRoute,chatWithBot);


export default router;