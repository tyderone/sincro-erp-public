import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization of Gemini API client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is missing. Sincro AI Co-pilot will fall back to rule-based execution.");
      return null;
    }
    try {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } catch (err) {
      console.error("Failed to initialize GoogleGenAI client:", err);
      return null;
    }
  }
  return aiClient;
}

// REST API Proxy Route for Secure Gemini interaction
app.post("/api/gemini/chat", async (req, res) => {
  const { message, previousChatHistory, systemContext } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  const ai = getGeminiClient();

  // Graceful Fallback if API key is not present or initialization failed
  if (!ai) {
    return res.json({
      reply: `[SIMULATED OFFLINE CO-PILOT]
It looks like the GEMINI_API_KEY is not configured yet in the Settings panel. I'm operating in Sandbox mode!

For your query: "${message}"

Here is an omnichannel recommendation:
- **Optimization Strategy**: To avoid overselling across Tokopedia and Shopee when running multiple stores, always maintain an safety stock buffer of 2-3 units.
- **Title Advice**: Use marketplace-specific keywords at the start of titles. e.g., "[SUPER BRAND] Eiger Wanderlust..." for Shopee and "Eiger Wanderlust Backpack 32L..." for Tokopedia.
- **Disputed Returns**: Address buyer reviews promptly by offering friendly vouchers or immediate refund follow-up templates.

*To enable rich, smart AI generated suggestions custom to your real store inventory, please configure your GEMINI_API_KEY in the AI Studio Settings secrets panel.*`,
      simulated: true
    });
  }

  try {
    // Format conversation history for Gemini Pro or Flash API format
    const contents = [
      {
        role: "user",
        parts: [
          {
            text: `You are the Sincro OMS AI Co-pilot, an elite omnichannel ERP advisor and copywriter specialized in Southeast Asian marketplaces (Shopee, Tokopedia, TikTok Shop, Lazada, Shopify, WeChat store, WooCommerce). 
Your user, Jordy Tan, is managing a professional retail registry.

System context info:
${systemContext || "No custom context passed."}

Answer politely, objectively, and avoid dry generic lists. Write with professional e-commerce expertise, utilizing currency references in IDR (Rp), SGD, or MYR where appropriate. Suggest real-world tactics for listing optimization, mapping safety buffers, logistics, and multi-store listing strategies. Keep answers scannable.`
          }
        ]
      }
    ];

    // Append history
    if (Array.isArray(previousChatHistory)) {
      previousChatHistory.forEach((chatItem: { role: string; content: string }) => {
        contents.push({
          role: chatItem.role === "user" ? "user" : "model",
          parts: [{ text: chatItem.content }]
        });
      });
    }

    // Append current query
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
    });

    const replyText = response.text || "I apologize, but I was unable to compile a recommendation for this query. Let's try rephrasing.";
    return res.json({ reply: replyText, simulated: false });

  } catch (err: any) {
    console.error("Gemini Generation Error:", err);
    return res.status(500).json({
      error: "Failed to communicate with Gemini API on server side.",
      details: err.message,
      reply: "Oops, Sincro AI encountered a network or quota calculation block. Let me offer a quick local sandbox tip: For multi-shop routing, ensure that your mapping links have validated Client Secrets."
    });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Configure Vite middleware for development or Static builds for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite development middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Setting up production static folder asset serving...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sincro ERP Full-Stack Server running on port ${PORT}`);
  });
}

startServer();
