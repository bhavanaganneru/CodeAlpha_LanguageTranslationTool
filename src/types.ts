export interface Language {
  code: string;
  name: string;
  flag?: string;
}

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "hi", name: "Hindi", flag: "🇮🇳" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
];

export interface TranslationResult {
  translatedText: string;
  detectedLanguage: string;
  tone: "Formal" | "Casual" | "Neutral" | string;
  toneExplanation: string;
  toneConfidence: number;
  isSimulated?: boolean;
  culturalNotes?: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  text: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  detectedLanguage?: string;
  tone: string;
  culturalNotes?: string;
}
