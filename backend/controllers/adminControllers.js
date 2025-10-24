import { db } from "../database/db.js";


export const adminDashboard = async (req, res) => {
  try {
    const students = await db.query(
                  `SELECT s.*,
            COALESCE(m.marks, 0) AS marks,
            m.created_at
      FROM studentInfo AS s
      LEFT JOIN (
          SELECT DISTINCT ON (student_id)
                student_id,
                marks,
                created_at
          FROM scores
          ORDER BY student_id, created_at DESC
      ) AS m
      ON s.id = m.student_id;`
    );

    const doctors = await db.query(
      `SELECT id, doctor_name,email FROM doctors`
    );

    const appointments = await db.query(
      `SELECT a.id, a.doc_id, d.doctor_name, a.student_id, s.username AS student_name,
              a.appointment_reason, a.appointment_status
       FROM appointments a
       JOIN doctors d ON a.doc_id = d.id
       JOIN studentInfo s ON a.student_id = s.id
       ORDER BY a.id DESC`
    );

    res.json({stats: {
        students: students.rows.length,
        doctors: doctors.rows.length,
        appointments: appointments.rows.length,
      },
      students: students.rows,
      doctors: doctors.rows,
      appointments: appointments.rows,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal server error" });
  }
}


export const logout = async(req,res) => {
  try {
    res.clearCookie("jwt", {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
  });
  res.json({ message: "Admin logged out" });
  } catch (error) {
    console.log(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export const deleteStudent = async (req, res) => {
  try {
    await db.query("DELETE FROM studentInfo WHERE id = $1", [req.params.id]);
    res.json({ message: "Student deleted" });
  } catch (err) {
    console.error("admin/delete student:", err);
    res.status(500).json({ error: "Internal error" });
  }
}


export const appointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await db.query("UPDATE appointments SET appointment_status = $1 WHERE id = $2", [status, id]);
    res.json({ message: "Appointment status updated" });
  } catch (err) {
    console.error("admin/update appointment:", err);
    res.status(500).json({ error: "Internal error" });
  }
}


export const deleteDoctors = async (req, res) => {
  try {
    await db.query("DELETE FROM doctors WHERE id = $1", [req.params.id]);
    res.json({ message: "Doctor deleted" });
  } catch (err) {
    console.error("admin/delete doctor:", err);
    res.status(500).json({ error: "Internal error" });
  }
}


export const deleteAppointment = async (req, res) => {
  try {
    await db.query("DELETE FROM appointments WHERE id = $1", [req.params.id]);
    res.json({ message: "Appointment deleted" });
  } catch (err) {
    console.error("admin/delete appointment:", err);
    res.status(500).json({ error: "Internal error" });
  }
}


export const departmentSummary = async (req, res) => {
  try {
    const query = `
      SELECT s.department,
             COUNT(DISTINCT s.id) AS total_students,
             COUNT(DISTINCT CASE WHEN DATE_TRUNC('month', m.created_at) = DATE_TRUNC('month', CURRENT_DATE)
                                 THEN s.id END) AS active_students,
             ROUND(AVG(m.marks),2) AS avg_marks,
             ROUND(
               100.0 * COUNT(DISTINCT CASE WHEN DATE_TRUNC('month', m.created_at) = DATE_TRUNC('month', CURRENT_DATE)
                                           THEN s.id END)::numeric 
               / NULLIF(COUNT(DISTINCT s.id),0),2
             ) AS active_percentage
      FROM studentInfo s
      LEFT JOIN scores m ON s.id = m.student_id
      GROUP BY s.department
      ORDER BY s.department;
    `;
    const { rows } = await db.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export const collegeSummary = async (req, res) => {
  try {
    const query = `
      SELECT TO_CHAR(DATE_TRUNC('month', m.created_at), 'Mon') AS month,
       ROUND(AVG(m.marks),2) AS avg_marks,
       COUNT(DISTINCT m.student_id) AS active_students,
            (SELECT COUNT(*) FROM studentInfo) AS total_students,
            ROUND(
              100.0 * COUNT(DISTINCT m.student_id)::numeric 
              / NULLIF((SELECT COUNT(*) FROM studentInfo),0), 2
            ) AS active_percentage
      FROM scores m
      GROUP BY DATE_TRUNC('month', m.created_at)
      ORDER BY DATE_TRUNC('month', m.created_at);
    `;
    const { rows } = await db.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export const departmentWise = async (req, res) => {
  try {
    const { department } = req.body;
     const query = `
      SELECT TO_CHAR(DATE_TRUNC('month', m.created_at), 'Mon') AS month,
             ROUND(AVG(m.marks),2) AS avg_marks,
             COUNT(DISTINCT m.student_id) AS active_students,
             (SELECT COUNT(*) FROM studentInfo WHERE department = $1) AS total_students,
             ROUND(100.0 * COUNT(DISTINCT m.student_id)
                   / NULLIF((SELECT COUNT(*) FROM studentInfo WHERE department = $1),0),2) AS active_percentage
      FROM studentInfo s
      JOIN scores m ON s.id = m.student_id
      WHERE s.department = $1
      GROUP BY DATE_TRUNC('month', m.created_at)
      ORDER BY DATE_TRUNC('month', m.created_at);
    `;
    const { rows } = await db.query(query, [department]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


export const studentDept = async (req, res) => {
  try {
    const { department } = req.body;
    const totalMarks = 24; // maximum possible marks

    const query = `
     SELECT s.id,
       s.username,
       s.department,
       (SELECT m2.marks 
        FROM scores m2 
        WHERE m2.student_id = s.id 
        ORDER BY m2.created_at DESC 
        LIMIT 1) AS latest_marks,
       ROUND(AVG(m.marks),2) AS avg_marks,
       ROUND((SELECT m2.marks FROM scores m2 
              WHERE m2.student_id = s.id 
              ORDER BY m2.created_at DESC 
              LIMIT 1) * 100.0 / $2, 2) AS percentage,
       RANK() OVER (ORDER BY AVG(m.marks) DESC) AS rank_position,
       ROUND(100.0 * COUNT(DISTINCT m.student_id)
             / NULLIF((SELECT COUNT(*) FROM studentInfo WHERE department = $1),0),2) AS active_percentage
FROM studentInfo s
JOIN scores m ON s.id = m.student_id
WHERE s.department = $1
GROUP BY s.id,s.username, s.department
ORDER BY rank_position;
    `;

    const { rows } = await db.query(query, [department, totalMarks]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const getProfile = async (req, res) => {
  const studentId = req.params?.id;
  const totalMarks = 24; 

  try {
    const query = `
      SELECT s.*,
             (SELECT m2.marks 
              FROM scores m2 
              WHERE m2.student_id = s.id 
              ORDER BY m2.created_at DESC 
              LIMIT 1) AS latest_marks,
             ROUND(AVG(m.marks), 2) AS avg_marks,
             ROUND(
               (SELECT m2.marks 
                FROM scores m2 
                WHERE m2.student_id = s.id 
                ORDER BY m2.created_at DESC 
                LIMIT 1) * 100.0 / $2, 2
             ) AS percentage,
             RANK() OVER (
               PARTITION BY s.department
               ORDER BY AVG(m.marks) DESC
             ) AS rank_position,
             ROUND(
               100.0 * COUNT(DISTINCT m.student_id) /
               NULLIF((SELECT COUNT(*) FROM studentInfo WHERE department = s.department),0),
               2
             ) AS active_percentage,
             json_agg(
               json_build_object(
                 'month', TO_CHAR(m.created_at, 'Month'),
                 'year', EXTRACT(YEAR FROM m.created_at),
                 'marks', m.marks,
                 'date', m.created_at
               )
             ) AS monthly_scores
      FROM studentInfo s
      JOIN scores m ON s.id = m.student_id
      WHERE s.id = $1
      GROUP BY s.id;
    `;

    const values = [studentId, totalMarks];
    const result = await db.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    const studentProfile = result.rows[0];

    // Organize monthly_scores by "Month Year" keys
    const scoresByMonth = {};
    if (studentProfile.monthly_scores) {
      studentProfile.monthly_scores.forEach((s) => {
        const key = `${s.month.trim()} ${s.year}`;
        if (!scoresByMonth[key]) scoresByMonth[key] = [];
        scoresByMonth[key].push({ marks: s.marks, date: s.date });
      });
    }

    // Remove raw monthly_scores array
    delete studentProfile.monthly_scores;

    // Attach organized scores
    studentProfile.scores = scoresByMonth;

    res.json(studentProfile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}