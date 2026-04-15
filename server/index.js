import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/generate-quiz", async (req, res) => {
  const { topic } = req.body;

  // 🔥 Safety check
  if (!topic) {
    return res.json({ quiz: "Please enter a topic" });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "user",
          content: `Generate 5 multiple choice questions on "${topic}".
Format:
Q1: Question
A. Option
B. Option
C. Option
D. Option
Answer: Correct option`
        }
      ],
    });

    const quiz = response.choices?.[0]?.message?.content;

    // 🔥 fallback if undefined
    if (!quiz) {
      return res.json({ quiz: "No quiz generated. Try again." });
    }

    res.json({ quiz });

  } catch (error) {
    console.error("ERROR:", error.message);
    res.json({ quiz: "Error generating quiz. Check API key or internet." });
  }
});

app.listen(5000, () => {
  console.log("✅ Server running on http://localhost:5000");
});