import express from "express";
import bodyParser from "body-parser";
import fetch from "node-fetch";

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;

// Haupt-WebHook für ManyChat
app.post("/manychat/webhook", async (req, res) => {
  try {
    const body = req.body;
    console.log("📩 Eingehende Anfrage von ManyChat:", JSON.stringify(body, null, 2));

    const userMessage = body?.data?.text || "";
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "Du bist ein freundlicher Instagram-Assistent, der kurz und natürlich antwortet." },
          { role: "user", content: userMessage },
        ],
      }),
    });

    const data = await openaiResponse.json();
    const botReply = data.choices?.[0]?.message?.content || "Ich habe dich leider nicht verstanden 😅";

    res.json({
      version: "v2",
      content: {
        messages: [
          {
            type: "text",
            text: botReply,
          },
        ],
      },
    });
  } catch (error) {
    console.error("❌ Fehler im Webhook:", error);
    res.status(500).send("Serverfehler");
  }
});

// Health Check
app.get("/", (req, res) => {
  res.send("✅ Instagram AI Agent läuft!");
});

app.listen(PORT, () => console.log(`🚀 Server läuft auf Port ${PORT}`));
