import { db } from "../database/db.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';

dotenv.config();


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model:  "gemini-2.5-flash-lite" });

export const askQuestion = async(req,res) => {
    try {
        const { rows } = await db.query(`
      SELECT q.q_no, q.question_text, 
             json_build_object(
               'Never', m.never,
               'Sometimes', m.sometimes,
               'Often', m.often,
               'Nearly every day', m.nearly_everyday
             ) AS options
      FROM questions q
      JOIN marks m ON q.q_no = m.q_no
      ORDER BY q.q_no
    `);
    res.json(rows);
        
    } catch (error) {
        console.log(`Error in Asks questions : ${error}`);
        return res.status(500).json({error : "Internall server error"});
    }
}
export const saveResult = async (req, res) => {
  try {
    const { marks } = req.body;
    const userdata = await db.query(`SELECT id,username, rollno, email, mobileNumber, collegeName FROM studentInfo WHERE id = $1`,[req.user.id])
    
    const student = userdata.rows[0];
    if (!student.id || marks === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const query = `
      INSERT INTO scores (student_id, marks, created_at)
      VALUES ($1, $2, NOW())
      RETURNING *;
    `;

    const values = [student.id, marks];
    const { rows } = await db.query(query, values);

    return res.status(201).json({
      message: "Result saved successfully",
      result: rows[0],
    });
  } catch (error) {
    console.error("Error saving result:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
// POST /api/user/getmarks
export const getLatestMarks = async (req, res) => {
  try {
    const student_id = req.user.id;
    const result = await db.query(
      `SELECT * FROM scores WHERE student_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [student_id]
    );
    res.json({ latest: result.rows[0] || { marks: 0 } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Unable to fetch marks" });
  }
};

// GET /api/user/history
export const getMarksHistory = async (req, res) => {
  try {
    const student_id = req.user.id;
    const result = await db.query(
      `SELECT * FROM scores WHERE student_id = $1 ORDER BY created_at DESC`,
      [student_id]
    );
    res.json({ history: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Unable to fetch marks history" });
  }
};

export const doctors = async(req,res) => {
  try {

    const result = await db.query(`SELECT * FROM doctors`);
    if(result.rows.length == 0){
      return res.status(400).json({error : "Failed to fetch"});
    }

    res.status(200).json({
      doctors : result.rows
    })
    
  } catch (error) {
    console.log(error);
    return res.status(500).json({error : "Internal server error"})
    
  }
}

async function safeGenerateContent(model, prompt, retries = 5) {
  try {
    return await model.generateContent(prompt);
  } catch (error) {
    if (error.status === 429 && retries > 0) {
      console.warn(`⚠️ Rate limited (429). Waiting and retrying... Retries left: ${retries}`);
      // Wait 5–15 seconds depending on retries left
      const waitTime = (6 - retries) * 5000;
      await new Promise((r) => setTimeout(r, waitTime));
      return safeGenerateContent(model, prompt, retries - 1);
    }

    // Throw other errors
    throw error;
  }
}

export const aigeneratedques = async (req, res) => {
  try {
    const { symptoms, personality } = req.body;

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ error: "Please provide an array of symptoms." });
    }

    const prompt = `
    Generate 8 clinical-style mental health questions related to the given symptoms and personality.

    Format strictly as:
    1. Question text
    2. Question text
    3. Question text
    ...
    Domain label: [label name]

    Symptoms: ${symptoms.join(", ")}
    Personality: ${personality}
    `;


    const result = await safeGenerateContent(model, prompt);
    if (!result?.response?.text) {
      throw new Error("Empty response from Gemini API");
    }

    const raw = result.response.text();
    const lines = raw.split("\n").map(l => l.trim()).filter(l => l);
    const questions = [];
    let domainLabel = "";

    let qCount = 0;
    for (const line of lines) {
      if (/^\d+\./.test(line)) {
        qCount++;
        const questionText = line.replace(/^\d+\.\s*/, "");

        const options = await db.query(
          `SELECT never, sometimes, often, nearly_everyday FROM marks WHERE q_no = $1`,
          [qCount]
        );

        questions.push({
          q_no: qCount,
          question_text: questionText,
          options: options.rows[0] || {},
        });
      }

      if (line.toLowerCase().startsWith("domain label")) {
        domainLabel = line.replace("Domain label:", "").trim();
      }
    }
    
    
    

    res.json({
      domain_label: domainLabel || "Uncategorized",
      questions,
    });

  } catch (err) {
    console.error("❌ Error in aigeneratedques:", err);
    res.status(500).json({ error: err.message || "Failed to generate questions" });
  }
};
export const getExercises = async (req, res) => {
  const  userId  = req.user.id;

  try {
    
    console.log(userId);
    const scoreResult = await db.query(
      `SELECT marks 
       FROM scores 
       WHERE student_id = $1 
       ORDER BY created_at DESC 
       LIMIT 1`,
      [userId]
    );
      
    if (scoreResult.rows.length === 0) {
      return res.status(404).json({ message: "No scores found for this student" });
    }

    const marks = scoreResult.rows[0].marks;
    let tableName = "";

    
    if (marks >= 0 && marks <= 10) {
      tableName = "mild_exercises";
    } else if (marks >= 11 && marks <= 17) {
      tableName = "moderate_exercises";
    } else if (marks >= 18 && marks <= 24) {
      tableName = "severe_exercises";
    } else {
      return res.status(400).json({ message: "Invalid marks range" });
    }

  
    const exerciseResult = await db.query(
      `SELECT id, weekday_exercise, weekend_exercises 
       FROM ${tableName}`
    );

    res.json({
      userId,
      marks,
      severity: tableName.replace("_exercises", ""), 
      exercises: exerciseResult.rows,
    });

  } catch (err) {
    console.error("Error fetching exercises:", err);
    res.status(500).json({ message: "Server error" });
  }
}



export const getStreak = async (req, res) => {
  try {
    const studentid = req.user?.id;
    const result = await db.query(`SELECT streaks FROM studentInfo WHERE id = $1`, [studentid]);
    const streak = result.rows[0]?.streaks || 0;

    res.status(200).json({ streak : streak });
  } catch (error) {
    console.error("Error fetching streak:", error);
    res.status(500).json({ message: "Server error" });
  }
};


export const saveStreak = async (req, res) => {
  try {
    const studentid = req.user?.id;
    if (!studentid) return res.status(401).json({ message: "Unauthorized" });

    
    const result = await db.query(
      `UPDATE studentInfo SET streaks = streaks + 1 WHERE id = $1 RETURNING streaks`,
      [studentid]
    );

    const newStreak = result.rows[0].streaks;
    res.status(200).json({ newStreak });
  } catch (error) {
    console.error("Error saving streak:", error);
    res.status(500).json({ message: "Server error" });
  }
};


export const getProfile = async (req, res) => {
  const studentId = req.user?.id;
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