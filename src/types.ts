export enum WritingMode {
  PROFESSIONAL = "professional",
  CASUAL = "casual",
  ACADEMIC = "academic",
  CREATIVE = "creative"
}

export interface Correction {
  id: string; // Unique wrapper ID on the client
  original: string;
  replacement: string;
  offset: number;
  length: number;
  type: "spelling" | "grammar" | "fluency" | "punctuation";
  explanation: string;
}

export interface DocumentMetrics {
  accuracyScore: number;
  clarityScore: number;
  fluencyScore: number;
  overallFeedback: string;
  wordCount: number;
  charCount: number;
}

export interface Language {
  code: string;
  name: string;
  flag: string;
}

export interface CheckRequest {
  text: string;
  language: string; // "auto" or language code (e.g., "en", "es", "fr", "de")
  mode: WritingMode;
}

export interface CheckResponse {
  corrections: Omit<Correction, "id">[];
  languageDetected: string;
  overallMetrics: {
    accuracyScore: number;
    clarityScore: number;
    fluencyScore: number;
    overallFeedback: string;
  };
}
