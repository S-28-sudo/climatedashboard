import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import * as dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route for Gemini Chatbot
  app.post("/api/chat", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is required" });
      }

      const ai = new GoogleGenAI({ apiKey });
      const { history, userMessage, countries } = req.body;

      const changeCountryFunctionDeclaration = {
        name: "changeCountry",
        parameters: {
          type: Type.OBJECT,
          description: "Change the selected country/region in the dashboard.",
          properties: {
            country: {
              type: Type.STRING,
              description: `The name of the country or region to select. Available options: 'All', ${countries.slice(0, 100).map((c: string) => `'${c}'`).join(', ')}...`,
            },
          },
          required: ["country"],
        },
      };

      const systemInstruction = "You are a helpful assistant for a Global Climate Dashboard app. The app shows temperature and humidity trends from 2010 to 2023. It features a heatmap, a time-series chart, and an animated time slider. Answer the user's question concisely and helpfully. If the user asks to change the country or region, use the changeCountry tool.";

      const newHistory = [...(history || []), { role: 'user', parts: [{ text: userMessage }] }];

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: newHistory,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: [changeCountryFunctionDeclaration] }],
        },
      });

      const functionCalls = response.functionCalls;
      let functionCallResult = null;
      let finalResponseText = response.text;
      let updatedHistory = newHistory;

      if (functionCalls && functionCalls.length > 0) {
        const call = functionCalls[0];
        if (call.name === 'changeCountry' && call.args && typeof call.args.country === 'string') {
          functionCallResult = { name: call.name, args: call.args };
          
          updatedHistory.push(response.candidates?.[0]?.content);
          updatedHistory.push({
            role: 'user',
            parts: [{
              functionResponse: {
                name: 'changeCountry',
                response: { success: true, country: call.args.country }
              }
            }]
          });

          const followupResponse = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: updatedHistory,
            config: { systemInstruction }
          });
          
          finalResponseText = followupResponse.text;
          updatedHistory.push(followupResponse.candidates?.[0]?.content);
        }
      } else {
        updatedHistory.push(response.candidates?.[0]?.content);
      }

      res.json({
        text: finalResponseText,
        history: updatedHistory,
        functionCall: functionCallResult,
      });

    } catch (error: any) {
      console.error("Error in chat API:", error);
      res.status(500).json({ error: error.message || "Failed to communicate with AI" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
