/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Languages, 
  ArrowRightLeft, 
  Copy, 
  Check, 
  Trash2, 
  Sparkles, 
  Volume2, 
  VolumeX,
  AlertTriangle,
  Send,
  RefreshCw,
  Clock,
  BookOpen
} from "lucide-react";
import LanguageDropdown from "./components/LanguageDropdown";
import ToneIndicator from "./components/ToneIndicator";
import HistoryList from "./components/HistoryList";
import { HistoryItem, LANGUAGES, TranslationResult } from "./types";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("es");
  
  // Translation metadata and results
  const [detectedLanguage, setDetectedLanguage] = useState("");
  const [tone, setTone] = useState<string>("");
  const [toneExplanation, setToneExplanation] = useState("");
  const [toneConfidence, setToneConfidence] = useState(0);
  const [isSimulated, setIsSimulated] = useState(false);
  const [culturalNotes, setCulturalNotes] = useState("");

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedInput, setCopiedInput] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // History state
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("translator_history_v1");
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load history items", e);
    }
  }, []);

  // Save history helper
  const saveHistory = (items: HistoryItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem("translator_history_v1", JSON.stringify(items));
    } catch (e) {
      console.error("Failed to persist history items", e);
    }
  };

  const handleTranslate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText || !inputText.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: inputText,
          sourceLang,
          targetLang,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Translation failed");
      }

      const result: TranslationResult = await response.json();
      
      setTranslatedText(result.translatedText);
      setDetectedLanguage(result.detectedLanguage);
      setTone(result.tone);
      setToneExplanation(result.toneExplanation);
      setToneConfidence(result.toneConfidence);
      setIsSimulated(!!result.isSimulated);
      setCulturalNotes(result.culturalNotes || "");

      // Add to history list
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substring(4),
        timestamp: Date.now(),
        text: inputText,
        translatedText: result.translatedText,
        sourceLang,
        targetLang,
        detectedLanguage: result.detectedLanguage,
        tone: result.tone,
        culturalNotes: result.culturalNotes || "",
      };

      saveHistory([newItem, ...history.slice(0, 49)]); // Keep last 50 items

    } catch (err: any) {
      console.error("Translation request error:", err);
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwap = () => {
    if (sourceLang === "auto") {
      // Cannot swap logically with auto-detect, so we assign detectedLanguage code or current default
      const matched = LANGUAGES.find((l) => l.name.toLowerCase() === detectedLanguage.toLowerCase());
      if (matched) {
        setSourceLang(targetLang);
        setTargetLang(matched.code);
        setInputText(translatedText);
        setTranslatedText(inputText);
      } else {
        // Just swap targetLang to English and let sourceLang be Spanish
        const oldTarget = targetLang;
        setTargetLang(sourceLang === "auto" ? "en" : sourceLang);
        setSourceLang(oldTarget);
        setInputText(translatedText);
        setTranslatedText(inputText);
      }
    } else {
      const oldSource = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(oldSource);
      setInputText(translatedText);
      setTranslatedText(inputText);
    }
  };

  const handleCopy = (text: string, isInput: boolean) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (isInput) {
      setCopiedInput(true);
      setTimeout(() => setCopiedInput(false), 2000);
    } else {
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 2000);
    }
  };

  const handleSpeak = (textToSpeak: string) => {
    if (!textToSpeak || isSpeaking) return;
    
    try {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      const targetLanguageMap: Record<string, string> = {
        en: "en-US",
        es: "es-ES",
        fr: "fr-FR",
        ja: "ja-JP",
        hi: "hi-IN",
        de: "de-DE",
        it: "it-IT",
        pt: "pt-PT",
        zh: "zh-CN",
        ar: "ar-SA"
      };

      utterance.lang = targetLanguageMap[targetLang] || "en-US";
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("Text to speech failure", e);
    }
  };

  const selectHistoryItem = (item: HistoryItem) => {
    setInputText(item.text);
    setTranslatedText(item.translatedText);
    setSourceLang(item.sourceLang);
    setTargetLang(item.targetLang);
    setTone(item.tone);
    setToneExplanation("");
    setToneConfidence(100);
    setDetectedLanguage(item.detectedLanguage || "");
    setCulturalNotes(item.culturalNotes || "");
    setError(null);
  };

  const deleteHistoryItem = (id: string) => {
    const nextHistory = history.filter((item) => item.id !== id);
    saveHistory(nextHistory);
  };

  const clearAllHistory = () => {
    saveHistory([]);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-violet-500/30 selection:text-violet-200">
      
      {/* Dynamic Background Noise/Mesh decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-950/15 via-zinc-950 to-zinc-950 pointer-events-none" />
      
      {/* Top Header Bar */}
      <header className="relative border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
              <Languages className="h-4.5 w-4.5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-1">
                LingoTone <span className="font-mono text-[9px] bg-zinc-800 text-violet-400 px-1 py-0.5 rounded">v2.5</span>
              </h1>
              <p className="text-[10px] text-zinc-400">Context-Aware Translation & Style Analyzer</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-zinc-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Gemini Engine Active</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative max-w-6xl mx-auto px-4 sm:px-10 py-10 z-10">
        
        {/* Warning panel when Simulated Client status holds */}
        {isSimulated && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 shadow-sm" id="simulation-banner">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs">
              <h4 className="font-semibold text-amber-300">Running in Simulation Mode</h4>
              <p className="text-amber-400/90 mt-0.5">
                No custom <code className="font-mono text-zinc-200">GEMINI_API_KEY</code> has been detected. We are fulfilling translation results with high-fidelity simulated models. Set your secret API key inside <strong>Settings &gt; Secrets</strong> to unlock live language translation!
              </p>
            </div>
          </div>
        )}

        {/* Translation Workspace Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Workspace (Left 8 columns on large desktop) */}
          <section className="lg:col-span-8 space-y-6">
            
            {/* Control Panel (Language dropdown selection & swapping) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3.5 bg-zinc-900/30 border border-zinc-900 p-2.5 rounded-xl">
              
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider pl-1 mr-1">From</span>
                <LanguageDropdown 
                  selectedCode={sourceLang} 
                  onChange={(code) => setSourceLang(code)} 
                  isSource={true} 
                />
              </div>

              <button
                type="button"
                onClick={handleSwap}
                disabled={isLoading}
                className="flex items-center justify-center h-10 w-10 sm:h-9 sm:w-9 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 transition-all hover:bg-zinc-850 hover:text-white hover:border-zinc-700 active:scale-95 disabled:opacity-50"
                id="swap-languages-btn"
                title="Swap Languages"
              >
                <ArrowRightLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider pl-1 mr-1">To</span>
                <LanguageDropdown 
                  selectedCode={targetLang} 
                  onChange={(code) => setTargetLang(code === "auto" ? "es" : code)} 
                  isSource={false} 
                />
              </div>

            </div>

            {/* Translation Text Input & Output Card Pair */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Input Area */}
              <div className="relative rounded-xl border border-zinc-900 bg-zinc-900/10 focus-within:border-zinc-800 focus-within:ring-2 focus-within:ring-violet-500/10 transition-all">
                <div className="flex items-center justify-between border-b border-zinc-900 px-4 py-2 bg-zinc-950/45 rounded-t-xl">
                  <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                    Source Text
                    {detectedLanguage && sourceLang === "auto" && (
                      <span className="text-[10px] bg-violet-500/15 text-violet-300 font-semibold px-1.5 py-0.5 rounded">
                        Detected: {detectedLanguage}
                      </span>
                    )}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(inputText, true)}
                      disabled={!inputText}
                      className="p-1 rounded text-zinc-550 hover:text-zinc-200 transition-colors disabled:opacity-30"
                      title="Copy source text"
                    >
                      {copiedInput ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    {inputText && (
                      <button
                        type="button"
                        onClick={() => { setInputText(""); setTranslatedText(""); setTone(""); setCulturalNotes(""); }}
                        className="p-1 text-[11px] rounded font-medium text-zinc-500 hover:text-red-400 hover:bg-zinc-900 transition-all"
                        title="Clear input text"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type or paste text to translate..."
                    maxLength={4000}
                    className="w-full min-h-[220px] bg-transparent text-sm text-zinc-200 placeholder-zinc-650 resize-y outline-none font-normal leading-relaxed custom-scrollbar"
                    id="translation-input-textarea"
                  />
                  
                  <div className="flex items-center justify-between mt-3 text-[11px] text-zinc-650 font-mono">
                    <span>{inputText.length} / 4000 chars</span>
                    {inputText.length > 0 && (
                      <span>Linguistic style analyzed automatically</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Output Area */}
              <div className="relative rounded-xl border border-zinc-900 bg-zinc-900/10 focus-within:border-zinc-800 focus-within:ring-2 focus-within:ring-violet-500/10 transition-all">
                <div className="flex items-center justify-between border-b border-zinc-900 px-4 py-2 bg-zinc-950/45 rounded-t-xl">
                  <span className="text-xs font-medium text-zinc-400">Translated Translation</span>
                  
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSpeak(translatedText)}
                      disabled={!translatedText}
                      className="p-1 rounded text-zinc-550 hover:text-zinc-200 transition-colors disabled:opacity-30"
                      title="Listen to translation style"
                    >
                      {isSpeaking ? <Volume2 className="h-3.5 w-3.5 text-violet-400 animate-pulse" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(translatedText, false)}
                      disabled={!translatedText}
                      className="p-1 rounded text-zinc-550 hover:text-zinc-200 transition-colors disabled:opacity-30"
                      title="Copy translated output"
                    >
                      {copiedOutput ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-4 flex flex-col justify-between min-h-[268px]">
                  {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-16 space-y-3">
                      <div className="relative h-10 w-10">
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-violet-500/35 animate-spin"></div>
                        <div className="absolute inset-1 rounded-full border border-indigo-400 animate-ping"></div>
                      </div>
                      <p className="text-xs text-zinc-400 animate-pulse font-mono pl-1.5">Consulting Linguistic models...</p>
                    </div>
                  ) : (
                    <div className="leading-relaxed whitespace-pre-wrap text-sm text-violet-100 min-h-[160px]" id="translation-output-container">
                      {translatedText ? (
                        <div className="flex flex-col gap-4">
                          <div>{translatedText}</div>
                          <div>
                            <button
                              type="button"
                              onClick={() => handleCopy(translatedText, false)}
                              className="inline-flex items-center gap-2 rounded-lg bg-zinc-800/60 hover:bg-zinc-800 text-zinc-300 hover:text-white px-3.5 py-1.5 text-xs font-semibold border border-zinc-700/50 shadow-md transition-all active:scale-95 cursor-pointer"
                              id="clipboard-copy-btn"
                            >
                              {copiedOutput ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-400 animate-in zoom-in-50" />
                                  <span className="text-emerald-400 font-medium">Copied to Clipboard!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5 text-violet-400" />
                                  <span>Copy to Clipboard</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <span className="text-zinc-650 italic">Translation content will appear here...</span>
                      )}
                    </div>
                  )}

                  <div className="border-t border-zinc-900/50 pt-3 mt-4 flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="font-medium">
                      Target: {LANGUAGES.find((l) => l.code === targetLang)?.name}
                    </span>
                    {translatedText && !isLoading && (
                      <span className="text-emerald-500 flex items-center gap-1">
                        ✓ Translated successfully
                      </span>
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* Cultural & Slang Notes Card */}
            {culturalNotes && !isLoading && (
              <div 
                className="rounded-xl border border-teal-500/10 bg-teal-500/5 p-4.5 shadow-lg backdrop-blur-sm animate-in fade-in slide-in-from-top-2 duration-200" 
                id="cultural-slang-notes-card"
              >
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-500/10 text-teal-400">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold tracking-wide text-zinc-200">Cultural & Slang Notes</h3>
                </div>
                <p className="text-xs leading-relaxed text-zinc-300 pl-0 sm:pl-9 font-normal">
                  {culturalNotes}
                </p>
              </div>
            )}

            {/* ERROR DISPLAY */}
            {error && (
              <div className="rounded-lg border border-red-500/10 bg-red-500/5 p-3.5 text-xs text-red-400/90 flex items-center gap-2" id="translator-error">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500"></span>
                <span>Error: {error}</span>
              </div>
            )}

            {/* MAIN ACTION BAR & TONE INJECT COMBINATION */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                type="button"
                onClick={() => handleTranslate()}
                disabled={isLoading || !inputText.trim()}
                className="w-full sm:w-auto min-w-[200px] h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 font-semibold text-white shadow-xl shadow-violet-600/15 transition-all hover:brightness-110 active:scale-98 disabled:opacity-50 disabled:pointer-events-none"
                id="translate-primary-button"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-violet-200" />
                    <span>Translate & Analyze</span>
                  </>
                )}
              </button>

              <div className="text-xs text-zinc-500 leading-tight pr-2">
                Clicking <strong className="text-zinc-400">Translate & Analyze</strong> triggers Gemini to translate and evaluate formatting syntax to output tone attributes.
              </div>
            </div>

            {/* Automated Tone feedback Section */}
            <div className="pt-2">
              <ToneIndicator 
                tone={tone}
                explanation={toneExplanation}
                confidence={toneConfidence}
                isLoading={isLoading}
                isSimulated={isSimulated}
              />
            </div>

          </section>

          {/* SIDEBAR FOR RECENT HISTORY LOGS (Right 4 columns) */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-zinc-900 bg-zinc-900/10 p-5 shadow-sm">
              <HistoryList 
                items={history}
                onSelect={selectHistoryItem}
                onClearAll={clearAllHistory}
                onDelete={deleteHistoryItem}
              />
            </div>

            <div className="rounded-xl border border-zinc-900/60 bg-zinc-950 p-4.5 text-xs text-zinc-500 space-y-2">
              <h4 className="font-semibold text-zinc-400 flex items-center gap-1.5">
                <span>💡 Professional Tips</span>
              </h4>
              <ul className="list-disc list-inside space-y-1 pl-1 text-[11px] text-zinc-500 leading-relaxed">
                <li>Select "Auto-Detect" if you are unsure of the source dialect.</li>
                <li>Write robust paragraphs to improve accuracy of tone categorization.</li>
                <li>History entries are persisted locally for your convenience.</li>
              </ul>
            </div>
          </aside>

        </div>

      </main>

      {/* Styled Footer */}
      <footer className="relative mt-20 border-t border-zinc-900 py-10 bg-zinc-950/40 text-center z-10">
        <div className="max-w-6xl mx-auto px-4 text-xs text-zinc-600 space-y-1.5">
          <p>© 2026 LingoTone Translator App. All rights reserved.</p>
          <p className="flex justify-center items-center gap-1 font-mono text-[10px]">
            Powered by 
            <span className="text-violet-400">Google Gemini 3.5 Flash</span> 
            models in sandbox container environments.
          </p>
        </div>
      </footer>

    </div>
  );
}
