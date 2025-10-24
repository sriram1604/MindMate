import { db } from "../database/db.js";

export const makeAppointment = async (req, res) => {
  try {
    const student_id = req.user.id;
    const { doctor_name, reason } = req.body;

    // find doctor by name
    const doctor = await db.query(
      "SELECT id FROM doctors WHERE doctor_name = $1",
      [doctor_name]
    );

    if (doctor.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    const doc_id = doctor.rows[0].id;

    const newAppt = await db.query(
      `INSERT INTO appointments (student_id, doc_id, appointment_reason, appointment_status) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, student_id, doc_id, appointment_reason, appointment_status`,
      [student_id, doc_id, reason, "pending"]
    );

    return res.json({
      success: true,
      message: "Appointment booked successfully!",
      data: newAppt.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const getAppointments = async (req, res) => {
  try {

    
    const appts = await db.query(
      `SELECT a.id, a.appointment_reason, a.appointment_status, d.doctor_name 
       FROM appointments a 
       JOIN doctors d ON a.doc_id = d.id 
       WHERE a.student_id = $1`,
      [req.user.id]
    );
    
    res.json({ success: true, data: appts.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
}