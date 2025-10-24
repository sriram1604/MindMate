import jwt from "jsonwebtoken";
import dotenv from 'dotenv';
dotenv.config();

export default function protectAdmin(req, res, next) {
  try {
    const token = req.cookies.jwtforadmin;
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.SECRETPASS);
    if (decoded.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Not an admin" });
    }

    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}
