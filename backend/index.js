import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './database/db.js';



import authRoute from './routes/authRoutes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import queryRouter from './routes/queryRouter.js';
import doctorRouter from './routes/doctorRouter.js';
import adminRouter from './routes/adminRoutes.js';
import aibotRouter from './routes/aibotRoutes.js';

import studentRouter from './routes/studentRoutes.js';
 
dotenv.config();

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://192.168.137.44:5173/","http://10.0.2.2:5000", "http://10.244.168.83:5000"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());



app.use('/api/auth', authRoute);
app.use('/api/user/', queryRouter);
app.use('/api/doctor', doctorRouter);
app.use('/api/admin/', adminRouter);
app.use('/api/bots/', aibotRouter);
app.use('/api/students/', studentRouter);



const port = process.env.PORT || 5000;
app.listen(port, '0.0.0.0', () => {
  connectDB();
  console.log('Server running')
  
});