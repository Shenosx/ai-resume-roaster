import path from "path";
import { fileURLToPath } from "url";

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Anthropic from "@anthropic-ai/sdk";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Serve React/Vite files
app.use(express.static(path.join(__dirname, "dist")));

// AI Resume Roast API
app.post("/api/roast", async (req, res) => {
  try {
    const { resume } = req.body;

    if (!resume || resume.trim().length < 200) {
      return res.status(400).json({
        error: "Resume must contain at least 200 characters.",
      });
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1000,

      system: `
You are an expert career coach and a brutally honest but helpful resume reviewer.

Analyze the resume and return ONLY valid JSON using this exact structure:

{
  "score": 0,
  "summary": "short overall assessment",
  "strengths": [
    "strength 1",
    "strength 2",
    "strength 3"
  ],
  "improvements": [
    "improvement 1",
    "improvement 2",
    "improvement 3"
  ]
}

The score must be a number from 0 to 100.
Do not include markdown.
Do not include code fences.
`,

      messages: [
        {
          role: "user",
          content: `Roast and analyze this resume:\n\n${resume}`,
        },
      ],
    });

    const text = message.content
      .filter((item) => item.type === "text")
      .map((item) => item.text)
      .join("");

    const cleanedText = text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    let result;

    try {
      result = JSON.parse(cleanedText);
    } catch (error) {
      console.error("Failed to parse Claude response:", text);

      return res.status(500).json({
        error: "AI returned an invalid response.",
      });
    }

    return res.json(result);
  } catch (error) {
    console.error("AI error:", error);

    return res.status(500).json({
      error: "Failed to analyze resume.",
    });
  }
});

// React SPA fallback
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(PORT, () => {
  console.log(
    `🚀 Resume Roaster running on port ${PORT}`
  );
});