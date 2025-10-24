import { db } from "../database/db.js";
export const getAppointmentCount = async (req, res) => {
  try {
    const doctorId = req.params.id;

    const query = `
      SELECT 
        d.id AS doctor_id,
        d.doctor_name,
        COUNT(a.id) AS total_appointments,
        SUM(CASE WHEN a.appointment_status = 'completed' THEN 1 ELSE 0 END) AS completed_appointments,
        SUM(CASE WHEN a.appointment_status = 'pending' THEN 1 ELSE 0 END) AS pending_appointments,
        SUM(CASE WHEN a.appointment_status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_appointments
      FROM doctors d
      LEFT JOIN appointments a ON d.id = a.doc_id
      WHERE d.id = $1
      GROUP BY d.id, d.doctor_name;
    `;

    const result = await db.query(query, [doctorId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Doctor not found or no appointments" });
    }

    res.json(result.rows[0]);  
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAllAppointments = async(req,res) => {
    try {
         const doctorId = req.params.id;

    const query = `
      SELECT 
        a.id,
        s.username as student_name,
        a.appointment_reason,
        a.appointment_status
      FROM appointments a
      JOIN studentInfo s ON a.student_id = s.id
      WHERE a.doc_id = $1
      ORDER BY a.id DESC;
    `;

    const result = await db.query(query, [doctorId]);

    res.json(result.rows);
        
    } catch (error) {
        console.log(error);
        return res.status(500).json({error : "Internal server error"});
    }
}

export const changeAppointment = async(req,res)=>{
     try {
    const { status } = req.body; 
    const appointmentId = req.params.id;

    const query = `
      UPDATE appointments 
      SET appointment_status = $1 
      WHERE id = $2
      RETURNING *;
    `;

    const result = await db.query(query, [status, appointmentId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
}