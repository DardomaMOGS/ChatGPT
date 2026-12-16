
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN
}));

app.use(express.json({ limit: "20kb" }));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
  res.json({
    status: "online",
    message: "AI backend is running!"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Please provide messages."
      });
    }

    if (messages.length > 20) {
      return res.status(400).json({
        error: "Too many messages."
      });
    }

    const safeMessages = messages.map(message => {
      if (
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string"
      ) {
        throw new Error("Invalid message format.");
      }

      return {
        role: message.role,
        content: message.content.slice(0, 4000)
      };
    });

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL,
      input: safeMessages
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("AI request failed:", error.message);

    res.status(500).json({
      error: "The AI couldn't respond. Please try again."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AI backend running on port ${PORT}`);
});
