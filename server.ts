import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

// Lazy initialize Gemini AI client to avoid crashes if GEMINI_API_KEY is not initially set
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();

  // Basic payload parser limits for larger text inputs
  app.use(express.json({ limit: "5mb" }));

  // API Option: Server Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", time: new Date().toISOString() });
  });

  // API Option: Unified Translate and Analyze text endpoint
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, sourceLang, targetLang } = req.body;

      if (!text || !text.trim()) {
        return res.status(400).json({ error: "Input text is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        // Fallback simulated response with clear warning helper
        console.warn("GEMINI_API_KEY is not set. Providing standard placeholder response.");
        const textLower = text.toLowerCase();
        let fallbackCultural = "";
        if (textLower.includes("break a leg")) {
          fallbackCultural = "The phrase 'break a leg' is a theatrical idiom meaning 'good luck', rooted in superstitious performing beliefs that wishing direct good luck would do the opposite.";
        } else if (textLower.includes("piece of cake")) {
          fallbackCultural = "The expression 'piece of cake' is a common colloquial idiom meaning a task is extremely simple or easy to perform.";
        } else if (textLower.includes("bite the bullet")) {
          fallbackCultural = "The idiom 'bite the bullet' dates back to military practices of biting on a lead bullet during surgery to endure pain, meaning to face a grim situation with bravery.";
        } else if (textLower.includes("under the weather")) {
          fallbackCultural = "The idiom 'under the weather' refers to feeling slightly sick or unwell, originally referencing sailors going below deck during storms to prevent seasickness.";
        } else if (/\b(y'all|slang|lit|chill|bruh|no cap)\b/i.test(textLower)) {
          fallbackCultural = "Contains casual contemporary slang. 'Bruh' or 'No Cap' represent current internet/young colloquial standards for expressing disbelief or absolute truth.";
        }

        return res.json({
          translatedText: `[Simulated Translation into ${targetLang}]: "${text}" (Please insert your raw Google Gemini API Key in Settings > Secrets to activate real translation).`,
          detectedLanguage: sourceLang === "auto" ? "English" : sourceLang,
          tone: "Neutral",
          toneExplanation: "Tone analyzer fallback: No valid Gemini API Key was found in your server's environment variables.",
          toneConfidence: 100,
          isSimulated: true,
          culturalNotes: fallbackCultural
        });
      }

      const ai = getAiClient();
      const sourcePrompt = sourceLang === "auto"
        ? "Auto-detect the language from the voice/nature of the content and translate from it."
        : `Translate exactly from the specified source language: ${sourceLang}.`;

      const prompt = `
You are a highly professional, native-speaking expert language translator and linguistic, structural, and cultural analyzer.

Task:
1. Translate the provided text into "${targetLang}".
2. ${sourcePrompt}
3. Perform a linguistic analysis on the source text to detect its Tone (must be exactly 'Formal', 'Casual', or 'Neutral'), provide a confidence percentage (between 0 and 100), and write a polite, elegant 1-sentence explanation of why the input text has that tone.
4. If the source language option was "auto", identify and output the real detected language name. Otherwise, output the sourceLang name itself.
5. Identify any slang, idioms, metaphors, or culturally-specific terms present in the input text. If any exist, write a concise explanation of their cultural context, literal vs. figurative meaning, and stylistic nuance inside the 'culturalNotes' field. If the source text consists strictly of standard language without any slang, idioms, or colloquialisms, output a completely empty string ("") for the 'culturalNotes' field.

Input Text to translate:
"""
${text}
"""

Ensure correct JSON properties matching the schema.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedText: {
                type: Type.STRING,
                description: "The pristine translated output in the target language. Preserve paragraphs and lists."
              },
              detectedLanguage: {
                type: Type.STRING,
                description: "The name of the detected source language (e.g. 'Spanish', 'Japanese', 'Hindi')."
              },
              tone: {
                type: Type.STRING,
                description: "The tone classification. Must remain exactly one of: 'Formal', 'Casual', or 'Neutral'."
              },
              toneExplanation: {
                type: Type.STRING,
                description: "A short, clean 1-sentence overview explaining the syntax or words driving this tone."
              },
              toneConfidence: {
                type: Type.INTEGER,
                description: "Confidence percentage of tone categorization from 0 to 100."
              },
              culturalNotes: {
                type: Type.STRING,
                description: "Description of identified slang, idioms, metaphors, or cultural traits from the source text. Keep empty string if there are none."
              }
            },
            required: ["translatedText", "detectedLanguage", "tone", "toneExplanation", "toneConfidence", "culturalNotes"]
          }
        }
      });

      const jsonStr = response.text?.trim();
      if (!jsonStr) {
        throw new Error("Received empty text payload response from Gemini API.");
      }

      const parsedResult = JSON.parse(jsonStr);
      return res.json(parsedResult);

    } catch (error: any) {
      console.error("Translation server-side error:", error);
      return res.status(500).json({ error: error.message || "An error occurred during translation request." });
    }
  });

  // API Option: Live Tone detector alone (debounced calls from client typing)
  app.post("/api/analyze-tone", async (req, res) => {
    try {
      const { text } = req.body;

      if (!text || !text.trim()) {
        return res.status(400).json({ error: "Input text is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.json({
          tone: "Neutral",
          toneExplanation: "Tone analyzer: Please configure your Gemini API Key in Settings > Secrets to unlock live tone detection.",
          toneConfidence: 50,
          isSimulated: true
        });
      }

      const ai = getAiClient();
      const prompt = `
Analyze the linguistic nature and style of the text below.
Choose exactly one tone option: 'Formal', 'Casual', or 'Neutral'.
Explain why in a single short sentence, and give a confidence estimate from 0 to 100.

Input Text:
"""
${text}
"""
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tone: {
                type: Type.STRING,
                description: "Must be exactly: 'Formal', 'Casual', or 'Neutral'."
              },
              toneExplanation: {
                type: Type.STRING,
                description: "A concise 1-sentence stylistic observation."
              },
              toneConfidence: {
                type: Type.INTEGER,
                description: "Estimated percentage of correctness 0-100."
              }
            },
            required: ["tone", "toneExplanation", "toneConfidence"]
          }
        }
      });

      const jsonStr = response.text?.trim();
      if (!jsonStr) {
        throw new Error("Received empty tone detection payload.");
      }

      const parsedResult = JSON.parse(jsonStr);
      return res.json(parsedResult);

    } catch (error: any) {
      console.error("Tone Analysis error:", error);
      return res.status(500).json({ error: error.message || "An error occurred during status tone analysis." });
    }
  });

  // Vite integration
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
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}

startServer();
