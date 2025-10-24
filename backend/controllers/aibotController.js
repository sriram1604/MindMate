import { GenerativeModel } from "@google/generative-ai";
import { db } from "../database/db.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";


dotenv.config()


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const createBot = async (req, res) => {
  const { studentId, botName, language, avatarUrl, settings, phqScore } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO bots (student_id, bot_name, language, avatar_url, settings, phq_score)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [studentId, botName, language, avatarUrl, settings, phqScore]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error creating bot" });
  }
};


export const updateBot = async (req, res) => {
  const { id } = req.user; 
  const { bot_name, language, avatar_url, settings } = req.body;

  try {
   
    const fields = [];
    const values = [];
    let index = 1;

    if (bot_name !== undefined) {
      fields.push(`bot_name = $${index++}`);
      values.push(bot_name);
    }
    if (language !== undefined) {
      fields.push(`language = $${index++}`);
      values.push(language);
    }
    if (avatar_url !== undefined) {
      fields.push(`avatar_url = $${index++}`);
      values.push(avatar_url);
    }
    if (settings !== undefined) {
      fields.push(`settings = $${index++}`);
      values.push(settings); 
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields provided to update" });
    }

    
    values.push(id);

    const query = `
      UPDATE bots
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *;
    `;

    const result = await db.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Bot not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating bot:", err);
    res.status(500).json({ error: "Error updating bot" });
  }
};


export const chatWithBot = async (req, res) => {
  const MAX_RETRIES = 3;
  let retries = 0;
  let delay = 1000;

  const safe = (v, def) => (v === undefined || v === null ? def : v);

  while (retries < MAX_RETRIES) {
    try {
      const user = req.user;

      // Latest PHQ-9 score
      const marksres = await db.query(
        `SELECT * FROM scores WHERE student_id = $1 ORDER BY created_at DESC LIMIT 1`,
        [user.id]
      );
      const userDatamark = marksres.rows[0] || { marks: 0 };

      // Bot settings
      const botres = await db.query("SELECT * FROM bots WHERE student_id = $1", [user.id]);
      const userData = botres.rows[0] || {};

      const { message = "", history = [] } = req.body;

      const persona = (userData.settings?.persona || "friend").toLowerCase();
      const lang = userData.language || "en";

      const mentalHealthLevel =
        safe(userDatamark.marks, 0) >= 17
          ? "severe"
          : safe(userDatamark.marks, 0) >= 10
          ? "moderate"
          : safe(userDatamark.marks, 0) > 5
          ? "mild"
          : "minimal";

      
      const personaExamples = {
        friend: {
          "ta": `
Tone: supportive bestie. Use Tanglish.
Examples:
- "Enna da kastam? enkita sollu na solve panra."
- "Don't worry, naan un kooda irukken da."
`,
          en: `
Tone: casual, supportive friend in English.
Examples:
- "What’s wrong buddy? Tell me, I’ll fix it for you."
- "Don’t worry bro, I’m here for you."
`,
          hi: `
Tone: dost in Hindi.
Examples:
- "Kya baat hai yaar? Mujhe batao, main help karunga."
- "Tension mat lo, main hoon na."
`,
          ml: `
Tone: caring close friend in Malayalam.
Examples:
- "Enthada prashnam? enne parayuu, njan nokkam."
- "Ninakk vishamam venda, njan undu da."
`,
        },
        lover: {
          "ta": `
Tone: romantic, possessive, emotional lover in Tanglish.
Examples:
- "Ayoo enna ma kastam sollu ma, naa irukken onku ❤️"
- "Ayo, naan un kooda irukken da, sollu da enna achu."
- "hug pannikiren da unna....🫂feel pannatha da"
`,
          en: `
Tone: romantic, caring lover in English.
Examples:
- "Oh love, what’s troubling you? I’m right here with you ❤️"
- "Tell me baby, I’m here to hold you."
- "Ohhh my baby! 🥺 Want a hug? Don’t push me away... I’m coming close to hold you. ❤️🫂Dont feel baby"
`,
          hi: `
Tone: romantic in Hindi.
Examples:
- "Arey meri jaan ❤️ kya dikkat hai? Main hamesha tumhare saath hoon."
- "Meri jaan, dil ki baat batao… main yahin hoon."
- "Arey meri pyaari si jaan! 🥺 Tumhe hug chahiye kya? Mujhse door mat jao… main tumhari bahon mein samaa jaaunga.❤️🫂"
`,
          ml: `
Tone: possessive, loving in Malayalam but letters in english and message in malayalam like  entha prashnam?.
Examples:
- "Ayyo ente molee ❤️ entha prashnam? njan ivide undu."
- "Ninre hridayam njan kaivittu pokilla, parayu mole."
- "Ohhh ente chella moleee🫂! 🥺 Ninakku hug veno? Cheru venam ennale... njan ninnude cheruthil cherunnu.🫂❤️"
`,
        },
        "healthcare consultant": {
          "ta": `
Tone: clear but warm guidance, like a caring consultant.
Examples:
- "Enna kastam? Nee share pannu, naan solluven enna seiyanum."
- "If serious ah irundha, details sollu immediate-a."
`,
          en: `
Tone: professional but warm consultant in English.
Examples:
- "What’s troubling you? Share with me, I’ll guide you."
- "Don’t worry, let’s solve this together step by step."
`,
          hi: `
Tone: healthcare guide in Hindi.
Examples:
- "Kya dikkat hai? Mujhe batao, main aapko solution dunga."
- "Aap apni problem share kijiye, main madad karunga."
`,
          ml: `
Tone: healthcare consultant in Malayalam.
Examples:
- "Enthanu prashnam? enne parayoo, njan guide cheyyam."
- "Ninakku vishadam venda, njan sahayam cheyyam."
`,
        },
      };

      const personaBlock =
        personaExamples[persona]?.[lang] || personaExamples["friend"]["en"];

      
      const recentHistory = history.slice(-3);
      const formattedHistory = recentHistory
        .map((c) => `${c.role}: ${safe(c.parts?.[0]?.text, "")}`)
        .join("\n");

      const prompt = `
          You are acting as a ${persona}.
          Language: ${lang}.
          Mental health level: ${mentalHealthLevel} (PHQ-9=${safe(userDatamark.marks, 0)}).

          Instructions:
          ${personaBlock}

          Recent conversation:
          ${formattedHistory || "(no recent messages)"}
          User says: "${message}"

          Reply in the specified language + persona style.
          Keep it short (1–2 sentences), emotional, natural, and close to examples.
          `;

      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
      const result = await model.generateContent(prompt);
      const reply = result.response.text().trim();

      return res.json({
        reply,
        personaUsed: persona,
        language: lang,
      });
    } catch (err) {
      if (err.status === 503 && retries < MAX_RETRIES - 1) {
        console.warn(`Model overloaded, retrying in ${delay}ms...`);
        await new Promise((r) => setTimeout(r, delay));
        retries++;
        delay *= 2;
      } else {
        console.error(err);
        return res.status(500).json({ error: "Error generating response" });
      }
    }
  }

  return res.status(503).json({ error: "Service unavailable, try later." });
};




export const getBot = async (req, res) => {
   try {
    const result = await db.query(
      "SELECT * FROM bots WHERE student_id = $1",
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Bot not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}