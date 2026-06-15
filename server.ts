import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Check Endpoint
  app.post("/api/check", async (req, res) => {
    try {
      const { text, language, mode } = req.body;

      if (!text || typeof text !== "string" || text.trim() === "") {
        return res.json({
          corrections: [],
          languageDetected: language === "auto" ? "English" : language,
          overallMetrics: {
            accuracyScore: 100,
            clarityScore: 100,
            fluencyScore: 100,
            overallFeedback: "Start typing to receive instant real-time AI suggestions.",
          },
        });
      }

      if (!ai) {
        console.warn("GEMINI_API_KEY is not defined. Using mock editor responses.");
        return res.json(getMockResponse(text, language, mode));
      }

      // Instruct Gemini
      const systemInstruction = `You are an elite, multi-lingual spelling corrector and copywriter.
Analyze the user's text and identify spelling mistakes, grammar errors, punctuation mistakes, and stylistic/fluency enhancements based on the writing mode: "${mode}".
The target language is "${language}" (if "auto", detect it naturally).

IMPORTANT RULES:
1. Every correction MUST include:
   - "original": the exact substring from the user's text.
   - "replacement": the correct or improved replacement.
   - "offset": the EXACT 0-based character index where the original substring starts in the user's input.
   - "length": the character length of the original substring.
   - "type": must be "spelling", "grammar", "punctuation", or "fluency".
   - "explanation": a concise (1 sentence) explanation.
2. You MUST verify that the offset and length are perfectly accurate. The substring "text.substring(offset, offset + length)" MUST EXACTLY equal the "original" string.
3. If the writing style is natural and correct, do not force corrections. Only propose corrections that make sense for the chosen mode: "${mode}".
4. In Professional mode, suggest formal vocabulary and clear prose. In Casual mode, allow colloquialisms and keep enhancements light. In Academic mode, enhance for scholarly rigor and objective tone. In Creative mode, respect poetic of stylistic spacing but correct grammar/spelling.
5. If the entire text is fine, return an empty array of corrections.`;

      let checkResult;
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `Analyze the following text string:\n"${text}"`,
          config: {
            systemInstruction,
            temperature: 0.1, // Low temperature for high precision and consistent indexing
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                corrections: {
                  type: Type.ARRAY,
                  description: "Array of identified text issues with precise indices. Leave empty if no issues found.",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      original: { type: Type.STRING, description: "The incorrect search string inside the original input." },
                      replacement: { type: Type.STRING, description: "The correct suggestion." },
                      offset: { type: Type.INTEGER, description: "Exact 0-based character index in the text." },
                      length: { type: Type.INTEGER, description: "Length of original substring." },
                      type: {
                        type: Type.STRING,
                        enum: ["spelling", "grammar", "fluency", "punctuation"],
                        description: "Category of the correction."
                      },
                      explanation: { type: Type.STRING, description: "Brief 1-sentence reason or grammatical rule behind the fix." }
                    },
                    required: ["original", "replacement", "offset", "length", "type", "explanation"]
                  }
                },
                languageDetected: { type: Type.STRING, description: "The dominant language of the input, e.g., 'English', 'Spanish', 'French'." },
                overallMetrics: {
                  type: Type.OBJECT,
                  properties: {
                    accuracyScore: { type: Type.INTEGER, description: "Score from 0-100 indicating correctness of spelling, grammar, and punctuation." },
                    clarityScore: { type: Type.INTEGER, description: "Score from 0-100 indicating clarity and ease of reading." },
                    fluencyScore: { type: Type.INTEGER, description: "Score from 0-100 indicating style flow matched to the selected writing mode." },
                    overallFeedback: { type: Type.STRING, description: "Consolidated constructive 2-sentence writing summary." }
                  },
                  required: ["accuracyScore", "clarityScore", "fluencyScore", "overallFeedback"]
                }
              },
              required: ["corrections", "languageDetected", "overallMetrics"]
            }
          }
        });

        const responseText = response.text;
        if (!responseText) {
          throw new Error("Empty response received from Gemini");
        }

        checkResult = JSON.parse(responseText.trim());
      } catch (apiError: any) {
        // Safe backup engine handles temporary limit situations seamlessly.
        console.warn("Upstream prompt model is offline or processing volume is high. Switched to local text optimization.");
        checkResult = getMockResponse(text, language, mode);
        if (checkResult.overallMetrics) {
          checkResult.overallMetrics.overallFeedback = `[Backup Analyzer Engaged] Upstream AI is busy; using local backup text analyzer. ${checkResult.overallMetrics.overallFeedback}`;
        }
      }
      
      res.json(checkResult);
    } catch (outerException: any) {
      console.warn("AI check issue encountered:", outerException?.message || "Internal details");
      res.status(500).json({
        error: "Failed to process text corrections",
        details: outerException?.message || String(outerException)
      });
    }
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Fallback mock check function for local development / missing API key safety
function getMockResponse(text: string, language: string, mode: string) {
  const corrections: any[] = [];
  
  // Basic rule based checker across 4 languages to make sure the interface works perfectly without key too
  const searchTerms: { target: string; replace: string; explanation: string; type: string; lang: string }[] = [
    // English
    { target: "teh", replace: "the", explanation: "Corrected common spelling of 'the'.", type: "spelling", lang: "English" },
    { target: "recieve", replace: "receive", explanation: "Remember: 'i' before 'e' except after 'c'.", type: "spelling", lang: "English" },
    { target: "dont", replace: "don't", explanation: "Added missing apostrophe in standard contraction.", type: "punctuation", lang: "English" },
    { target: "freind", replace: "friend", explanation: "Corrected common typo: transposed e and i.", type: "spelling", lang: "English" },
    { target: "becuase", replace: "because", explanation: "Corrected spelling of 'because'.", type: "spelling", lang: "English" },
    { target: "adn", replace: "and", explanation: "Corrected keyboard typo of 'and'.", type: "spelling", lang: "English" },

    // Spanish
    { target: "entonses", replace: "entonces", explanation: "En español, se escribe con 'c' antes de 'e'.", type: "spelling", lang: "Spanish" },
    { target: "aser", replace: "hacer", explanation: "El verbo 'hacer' se escribe con 'h' inicial y 'c'.", type: "spelling", lang: "Spanish" },
    { target: "abia", replace: "había", explanation: "Ortografía: requiere 'h' inicial y acento en la 'í'.", type: "grammar", lang: "Spanish" },
    { target: "tambien", replace: "también", explanation: "Lleva tilde por ser aguda terminada en vocal o consonante 'n'.", type: "punctuation", lang: "Spanish" },
    { target: "haci", replace: "así", explanation: "La palabra affirming is 'así'. 'Haci' is a typo.", type: "spelling", lang: "Spanish" },

    // French
    { target: "pourtan", replace: "pourtant", explanation: "Le mot 'pourtant' prend un 't' muet final.", type: "spelling", lang: "French" },
    { target: "beaucou", replace: "beaucoup", explanation: "Orthographe: prend un 'p' muet final.", type: "spelling", lang: "French" },
    { target: "toujour", replace: "toujours", explanation: "L'adverbe prend toujours un 's' final.", type: "punctuation", lang: "French" },
    { target: "deja", replace: "déjà", explanation: "Accentuation requise: 'déjà'.", type: "punctuation", lang: "French" },
    { target: "tres", replace: "très", explanation: "L'adverbe prend un accent grave sur le 'è'.", type: "punctuation", lang: "French" },

    // German
    { target: "bischen", replace: "bisschen", explanation: "Wird im Deutschen immer mit Doppel-s geschrieben.", type: "spelling", lang: "German" },
    { target: "deustch", replace: "deutsch", explanation: "Buchstabendreher korrigiert: 'sch' statt 'stch'.", type: "spelling", lang: "German" },
    { target: "mus", replace: "muss", explanation: "Am Satzende oder nach kurzem Vokal steht ein Doppel-s.", type: "grammar", lang: "German" },
    { target: "naemlich", replace: "nämlich", explanation: "Umlaut 'ä' korrigiert statt 'ae'-Umschreibung.", type: "spelling", lang: "German" },
    { target: "interesant", replace: "interessant", explanation: "Das Wort 'interessant' wird mit Doppel-s geschrieben.", type: "spelling", lang: "German" }
  ];

  // Detect query language code or name
  let queryLang = language === "auto" ? "English" : language;
  
  // If auto, let's run a small heuristic check to see if we can detect Spanish, French, or German words instead!
  if (language === "auto") {
    const textLower = text.toLowerCase();
    if (textLower.includes("hacer") || textLower.includes("entonces") || textLower.includes("también") || textLower.includes("hola")) {
      queryLang = "Spanish";
    } else if (textLower.includes("pourtant") || textLower.includes("très") || textLower.includes("parce que") || textLower.includes("bonjour")) {
      queryLang = "French";
    } else if (textLower.includes("muss") || textLower.includes("deutsch") || textLower.includes("bitte") || textLower.includes("guten")) {
      queryLang = "German";
    }
  }

  // Filter terms by language
  const activeTerms = searchTerms.filter(t => t.lang === queryLang);

  for (const term of activeTerms) {
    let index = text.toLowerCase().indexOf(term.target);
    while (index !== -1) {
      corrections.push({
        original: text.substring(index, index + term.target.length),
        replacement: term.replace || term.target,
        offset: index,
        length: term.target.length,
        type: term.type,
        explanation: term.explanation
      });
      index = text.toLowerCase().indexOf(term.target, index + term.target.length);
    }
  }

  const length = text.length;
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  return {
    corrections,
    languageDetected: queryLang,
    overallMetrics: {
      accuracyScore: corrections.length > 0 ? Math.max(50, 100 - corrections.length * 10) : 100,
      clarityScore: length > 300 ? 95 : 85,
      fluencyScore: mode === "professional" ? 90 : 88,
      overallFeedback: corrections.length > 0
        ? `Identified ${corrections.length} potential typing improvements in ${queryLang}. Accept suggestions to polish your draft.`
        : `Excellent draft! Your spelling and grammar in ${queryLang} look spotless in this preview mode.`,
    }
  };
}

startServer();
