import { db } from "../database/db.js";
import bcrypt from 'bcrypt';
import generateToken from "../utils/generateToken.js";

import dotenv from "dotenv";
dotenv.config();

export const completeProfile = async (req, res) => {
  try {
    const { username, email, password,Department,gender,DOB,age,rollno, collegeName, mobileNumber, profileimg} = req.body;

    
    const checkResult = await db.query(
      `SELECT * FROM studentInfo WHERE email = $1`,
      [email]
    );

    if (checkResult.rows.length > 0) {
      console.log("User already exists:", checkResult.rows[0]);
      return res
        .status(400)
        .json({ error: "User already exists" }); 
    }


    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const result = await db.query(
      `INSERT INTO studentInfo (username, rollno, email, mobileNumber, collegeName, password,department,gender,dateOfBirth,age,profileimg) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
       RETURNING id, username, email, rollno, collegeName, mobileNumber`,
      [username,rollno, email, mobileNumber, collegeName, hashedPassword,Department,gender,DOB,age,profileimg]
    );

    //generateToken(result.rows[0].id , res);

    
    res.status(201).json({
      message: "User registered successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error(`sign-in connection error : ${error}`);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, role, accessKey } = req.body;

    let isUser;

    if (role === "student") {
      isUser = await db.query(
        `SELECT id, username, rollno, email, mobileNumber, collegeName, password 
         FROM studentInfo WHERE email = $1`,
        [email]
      );
    } else if (role === "doctor") {
      isUser = await db.query(
        `SELECT id, doctor_name, email, password FROM doctors WHERE email = $1`,
        [email]
      );
    } else if (role === "admin") {
      
      if (accessKey !== process.env.ADMIN_ACCESS_KEY) {
        return res.status(401).json({ error: "Invalid admin access key" });
      }

      
      generateToken("admin_id_placeholder", role, res); 
      return res.status(200).json({ users: { id: "admin", role } });
    }

    if (!isUser.rows.length) {
      return res.status(400).json({ error: "Invalid user" });
    }

    const user = isUser.rows[0];
    const hashedPassword = user.password;

    const isPassCorrect = await bcrypt.compare(password, hashedPassword);
    if (!isPassCorrect) {
      return res.status(400).json({ error: "Password incorrect" });
    }

    
    
    generateToken(user.id, role, res);

    res.status(200).json({ users: { ...user, role } });
  } catch (error) {
    console.log(`Error in login : ${error}`);
    return res.status(500).json({ error: "Internal server error" });
  }
};
export const logout = (req,res)=>{
    try {
        res.cookie("jwt", "" , { maxAge : 0})
        res.status(200).json({message : "Logout successfully"})
    } catch (error) {
        console.log(`Error in logout : ${error}`);
        res.status(500).json({error : "Internal Server Error"})
    }
}
export const getMe = async (req, res) => {
  try {
    console.log("req.user:", req.user);

    let user;
    if (req.user.role === "student") {
      const result = await db.query(
        `SELECT id, username, rollno, email, mobileNumber, collegeName,profileimg 
         FROM studentInfo 
         WHERE id = $1`,
        [req.user.id] 
      );
      user = result.rows[0];
    } else if (req.user.role === "doctor") {
      const result = await db.query(
        `SELECT id, doctor_name, email 
         FROM doctors 
         WHERE id = $1`,
        [req.user.id] 
      );
      user = result.rows[0];
    } else {
      return res.status(403).json({ error: "Unauthorized role" });
    }

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    console.log(`Error in getMe: ${error}`);
    res.status(500).json({ error: "Internal Server Error" });
  }
};



export const addDoctor = async(req,res) => {
  try {
    const {  email, password, id } = req.body;



    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const result = await db.query(
      `UPDATE doctors 
         SET email = $1,
             password = $2
       WHERE id = $3
       RETURNING id, doctor_name, email`,
      [email, hashedPassword, id]
    );

    //generateToken(result.rows[0].id , res);

    
    res.status(201).json({
      message: "User registered successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error(`sign-in connection error : ${error}`);
    res.status(500).json({ error: "Internal server error" });
  }
}


export const forgotpass = async(req,res) => {
  try {
    const email = req.body.email;
    const result = await db.query(`SELECT * FROM studentInfo WHERE email = $1`,[email]);

    const password = req.body.password;

    if(result.rows.length === 0){
      return res.status(400).json({error : "No user found"});
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password,salt);
    
    const updated = await db.query(`UPDATE studentInfo SET password = $1 WHERE email = $2 RETURNING *`,[hashedPassword,result.rows[0].email]);

    return res.status(200).json(updated.rows[0]);
    
  } catch (error) {
    console.error(`sign-in connection error : ${error}`);
    res.status(500).json({ error: "Internal server error" });
  }
}