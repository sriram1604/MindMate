import { db } from "../database/db.js";

// Get online trained students (for untrained users)
export const getOnlineTrainedStudents = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.id AS student_id, s.username AS name, s.email,s.profileimg
       FROM studentInfo s
       JOIN trained_students t ON s.id = t.student_id
       WHERE s.is_online = true`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching online trained students:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Send a chat message
export const sendMessage = async (req, res) => {
  const { to, message } = req.body;
  const from = req.user.id;

  try {
    await db.query(
      "INSERT INTO chats (sender_id, receiver_id, message) VALUES ($1, $2, $3)",
      [from, to, message]
    );
    res.json({ success: true, from, to, message });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get chat messages with a specific user
export const getMessages = async (req, res) => {
  try {
    const { studentId } = req.query;
    const myId = req.user.id;

    if (!studentId) return res.status(400).json({ error: "studentId is required" });

    const result = await db.query(
      `SELECT * FROM chats 
       WHERE (sender_id = $1 AND receiver_id = $2) 
         OR (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC`,
      [myId, parseInt(studentId)]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get assigned students for a trained user
export const getAssignedStudents = async (req, res) => {
  try {
    const trainedId = req.user.id;
    // Assuming a trained user can see a list of untrained students they have chatted with
    const result = await db.query(
      `SELECT DISTINCT ON (s.id) s.id AS student_id, s.username AS name, s.email, s.is_online
       FROM chats c
       JOIN studentInfo s ON s.id = c.sender_id
       WHERE c.receiver_id = $1`,
      [trainedId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Check if the current user is trained
export const checkIfTrained = async (req, res) => {
  try {
    const studentId = req.user.id;

    const result = await db.query(
      "SELECT * FROM trained_students WHERE student_id = $1",
      [studentId]
    );

    res.json({ isTrained: result.rows.length > 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};