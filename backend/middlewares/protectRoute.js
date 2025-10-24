import { db } from "../database/db.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const protectRoute = async (req, res, next) => {
  try {
    const cookie = req.cookies.jwtforstuds;

    if (!cookie) {
      return res.status(401).json({ error: "No auth cookie found. Please log in." });
    }

   
    const decoded = jwt.verify(cookie, process.env.SECRETPASS);
    if (!decoded) {
      return res.status(401).json({ error: "Invalid token. Please log in again." });
    }

    console.log(decoded);

    let user;
    if (decoded.role === "student") {
      const result = await db.query(
        `SELECT id, username, rollno, email, mobileNumber, collegeName,profileimg 
         FROM studentInfo WHERE id = $1`,
        [decoded.userId]
      );
      user = result.rows[0];
    } else if (decoded.role === "doctor") {
      const result = await db.query(
        `SELECT id, doctor_name, email 
         FROM doctors WHERE id = $1`,
        [decoded.userId]
      );
      user = result.rows[0];
    } else {
      return res.status(403).json({ error: "Unauthorized role" });
    }

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

   
    req.user = { ...user, role: decoded.role };

    next();
  } catch (error) {
    console.error(`protectRoute error:`, error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export default protectRoute;


export function verifySocket(socket, next) {
  try {
    const token = socket.handshake.headers.cookie
      ?.split("; ")
      .find((row) => row.startsWith("jwtforstuds="))
      ?.split("=")[1];

    if (!token) return next(new Error("No token"));
    console.log(token)

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) return next(new Error("Unauthorized"));
      socket.studentId = user.studentId;
      next();
    });
  } catch (err) {
    next(new Error("Auth failed"));
  }
}