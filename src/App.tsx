import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Languages, 
  Check, 
  ArrowRight, 
  Cpu, 
  RefreshCw, 
  Volume2, 
  Copy, 
  Trash2, 
  Info, 
  X, 
  BookOpen, 
  CheckCircle, 
  Sliders, 
  Network,
  Code,
  FileText,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { WritingMode, Correction, DocumentMetrics, Language } from "./types";
import { TensorFlowAutocorrectModel } from "./utils/tfEngine";

const LANGUAGES: Language[] = [
  { code: "auto", name: "Auto-Detect Language", flag: "🌐" },
  { code: "English", name: "English", flag: "🇺🇸" },
  { code: "Spanish", name: "Spanish (Español)", flag: "🇪🇸" },
  { code: "French", name: "French (Français)", flag: "🇫🇷" },
  { code: "German", name: "German (Deutsch)", flag: "🇩🇪" },
  { code: "Japanese", name: "Japanese (日本語)", flag: "🇯🇵" },
];

const INSTANT_AUTOCORRECTS: Record<string, string> = {
  teh: "the",
  dont: "don't",
  cant: "can't",
  recieve: "receive",
  freind: "friend",
  becuase: "because",
  adn: "and",
  im: "I'm",
  wont: "won't",
  seperate: "separate",
  definately: "definitely",
  acheive: "achieve",
  occured: "occurred",
  goverment: "government",
  untill: "until",
  truely: "truly",
};

export default function App() {
  // Input text state
  const [text, setText] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("autocorrect_text");
      return saved !== null ? saved : "Welcome to the AI-driven Autocorrect Tool! Type somethin hear... teh instant corrector will automatically fix common typos when you press spacebar. You can also review deep context grammar and fluency suggestions in teh sidebar panel on your right.";
    } catch (e) {
      return "Welcome to the AI-driven Autocorrect Tool! Type somethin hear... teh instant corrector will automatically fix common typos when you press spacebar. You can also review deep context grammar and fluency suggestions in teh sidebar panel on your right.";
    }
  });
  
  // App states
  const [language, setLanguage] = useState<string>(() => {
    try {
      return localStorage.getItem("autocorrect_language") || "auto";
    } catch (e) {
      return "auto";
    }
  });
  const [mode, setMode] = useState<WritingMode>(() => {
    try {
      const saved = localStorage.getItem("autocorrect_mode");
      return (saved as WritingMode) || WritingMode.PROFESSIONAL;
    } catch (e) {
      return WritingMode.PROFESSIONAL;
    }
  });
  const [enableInstantAutocorrect, setEnableInstantAutocorrect] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("autocorrect_enable_instant");
      return saved !== null ? saved === "true" : true;
    } catch (e) {
      return true;
    }
  });
  const [selectedSidebarTab, setSelectedSidebarTab] = useState<"suggestions" | "metrics" | "settings">(() => {
    try {
      const saved = localStorage.getItem("autocorrect_sidebar_tab");
      return (saved as "suggestions" | "metrics" | "settings") || "suggestions";
    } catch (e) {
      return "suggestions";
    }
  });

  // Persist state to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem("autocorrect_text", text);
    } catch (e) {
      console.warn("localStorage setItem failed:", e);
    }
  }, [text]);

  useEffect(() => {
    try {
      localStorage.setItem("autocorrect_language", language);
    } catch (e) {
      console.warn("localStorage setItem failed:", e);
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem("autocorrect_mode", mode);
    } catch (e) {
      console.warn("localStorage setItem failed:", e);
    }
  }, [mode]);

  useEffect(() => {
    try {
      localStorage.setItem("autocorrect_enable_instant", String(enableInstantAutocorrect));
    } catch (e) {
      console.warn("localStorage setItem failed:", e);
    }
  }, [enableInstantAutocorrect]);

  useEffect(() => {
    try {
      localStorage.setItem("autocorrect_sidebar_tab", selectedSidebarTab);
    } catch (e) {
      console.warn("localStorage setItem failed:", e);
    }
  }, [selectedSidebarTab]);

  // TensorFlow Engine State Declarations
  const tfModelRef = useRef<TensorFlowAutocorrectModel | null>(null);
  const [tfModelTrained, setTfModelTrained] = useState<boolean>(false);
  const [isTrainingTf, setIsTrainingTf] = useState<boolean>(false);
  const [tfLearningRate, setTfLearningRate] = useState<number>(0.03);
  const [tfEpochs, setTfEpochs] = useState<number>(50);
  const [tfErrorSensitivity, setTfErrorSensitivity] = useState<"strict" | "medium" | "low">("medium");
  const [tfTrainingLogs, setTfTrainingLogs] = useState<{ epoch: number; loss: number; accuracy: number }[]>([]);
  const [enableTfHybrid, setEnableTfHybrid] = useState<boolean>(true);

  // References for mirrored editor scrolling
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  // Initialize TensorFlow system on Mount and Language change (with swift soft pre-training)
  useEffect(() => {
    if (!tfModelRef.current) {
      tfModelRef.current = new TensorFlowAutocorrectModel();
    }
    autoTrainTfModelSoft();
  }, []);

  useEffect(() => {
    autoTrainTfModelSoft();
  }, [language]);

  const autoTrainTfModelSoft = async () => {
    if (!tfModelRef.current) return;
    setIsTrainingTf(true);
    try {
      const selectedLangName = LANGUAGES.find(l => l.code === language)?.name || "English";
      const targetLang = selectedLangName.includes("Auto-Detect") ? "English" : selectedLangName;
      
      // Perform a soft training run immediately so the client classifier starts with fresh predictions
      await tfModelRef.current.train(
        targetLang,
        15, // fast 15 epochs pre-training
        tfLearningRate,
        (epoch, loss, accuracy) => {
          setTfTrainingLogs(prev => [...prev, { epoch, loss, accuracy }].slice(-4));
        }
      );
      setTfModelTrained(true);
    } catch (e) {
      console.warn("Soft TF train failed on background initialization:", e);
    } finally {
      setIsTrainingTf(false);
    }
  };

  const runFullTfTraining = async () => {
    if (!tfModelRef.current) return;
    setIsTrainingTf(true);
    setTfTrainingLogs([]);
    try {
      const selectedLangName = LANGUAGES.find(l => l.code === language)?.name || "English";
      const targetLang = selectedLangName.includes("Auto-Detect") ? "English" : selectedLangName;
      
      const result = await tfModelRef.current.train(
        targetLang,
        tfEpochs,
        tfLearningRate,
        (epoch, loss, accuracy) => {
          setTfTrainingLogs(prev => [...prev, { epoch, loss, accuracy }].slice(-6));
        }
      );
      setTfModelTrained(true);
      showToast(`Successfully fine-tuned TensorFlow model! Accuracy: ${(result.finalAcc * 100).toFixed(1)}%`);
    } catch (err: any) {
      console.error("TF Full training failure:", err);
      showToast(`Training failure: ${err.message || String(err)}`);
    } finally {
      setIsTrainingTf(false);
    }
  };
  
  // AI Results
  const [corrections, setCorrections] = useState<Correction[]>([]);
  const [detectedLang, setDetectedLang] = useState<string>("English");
  const [metrics, setMetrics] = useState<DocumentMetrics>({
    accuracyScore: 82,
    clarityScore: 85,
    fluencyScore: 78,
    overallFeedback: "Analyzing draft context...",
    wordCount: 0,
    charCount: 0
  });

  // UI state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [lastAutocorrectToast, setLastAutocorrectToast] = useState<string | null>(null);
  const [toastTimer, setToastTimer] = useState<NodeJS.Timeout | null>(null);
  const [activeCorrectionId, setActiveCorrectionId] = useState<string | null>(null);
  
  // Local active stats
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const charCount = text.length;

  // Sync scrolling between Textarea and Backdrop
  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (backdropRef.current) {
      backdropRef.current.scrollTop = e.currentTarget.scrollTop;
      backdropRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  // Check if cursor selection points to a correction
  const handleTextareaSelect = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const cursor = e.currentTarget.selectionStart;
    const found = corrections.find(
      c => cursor >= c.offset && cursor <= c.offset + c.length
    );
    if (found) {
      setActiveCorrectionId(found.id);
    }
  };

  // Trigger AI analysis with a debounce of 1200ms when typing pauses
  useEffect(() => {
    const timer = setTimeout(() => {
      triggerAiCheck();
    }, 1200);

    return () => clearTimeout(timer);
  }, [text, language, mode]);

  // Document metrics tracking
  useEffect(() => {
    setMetrics(prev => ({
      ...prev,
      wordCount,
      charCount
    }));
  }, [text, wordCount, charCount]);

  // Main full-stack proofreader call
  const triggerAiCheck = async () => {
    if (!text.trim()) {
      setCorrections([]);
      setMetrics({
        accuracyScore: 100,
        clarityScore: 100,
        fluencyScore: 100,
        overallFeedback: "Start typing in the box to receive real-time context corrections.",
        wordCount: 0,
        charCount: 0
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language, mode }),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP status ${response.status}`);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.details || data.error);
      }

      // Format corrections with unique IDs
      const mappedCorrections = (data.corrections || []).map((c: any, index: number) => ({
        ...c,
        id: `corr-${index}-${Date.now()}`
      }));

      // Supplement with TensorFlow on-device model predictions
      const tfSuggestions: Correction[] = [];
      if (enableTfHybrid && tfModelRef.current) {
        const threshold = tfErrorSensitivity === "strict" ? 0.85 : tfErrorSensitivity === "medium" ? 0.70 : 0.50;
        
        // Split text by punctuation into simple arrays to locate word offsets
        const wordRegex = /[a-zA-Zäöüßéèàùâêîôûçñíóáú]+/g;
        let match;
        let tfCount = 0;
        
        while ((match = wordRegex.exec(text)) !== null) {
          const w = match[0];
          const offset = match.index;
          const prediction = tfModelRef.current.predict(w, threshold);
          
          if (prediction && prediction.correct.toLowerCase() !== w.toLowerCase()) {
            const isAlreadyCovered = mappedCorrections.some(
              (c: any) => Math.abs(c.offset - offset) < 3 || c.original.toLowerCase() === w.toLowerCase()
            );
            
            if (!isAlreadyCovered) {
              tfSuggestions.push({
                id: `tf-corr-${tfCount++}-${Date.now()}`,
                original: w,
                replacement: prediction.correct,
                offset: offset,
                length: w.length,
                type: prediction.type as any || "spelling",
                explanation: `[TensorFlow.js Core - ${prediction.confidence}% confidence] ${prediction.explanation}`
              });
            }
          }
        }
      }

      setCorrections([...mappedCorrections, ...tfSuggestions]);
      setDetectedLang(data.languageDetected || "English");
      setMetrics({
        accuracyScore: data.overallMetrics?.accuracyScore ?? 100,
        clarityScore: data.overallMetrics?.clarityScore ?? 100,
        fluencyScore: data.overallMetrics?.fluencyScore ?? 100,
        overallFeedback: data.overallMetrics?.overallFeedback ?? "Draft completed.",
        wordCount,
        charCount
      });
    } catch (err: any) {
      console.error("Analysis failure:", err);
      setAnalysisError(err.message || String(err));
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Instant spacebar autocorrect with TensorFlow integration
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!enableInstantAutocorrect) return;

    // Trigger on Space or general punctuations
    if (e.key === " " || e.key === "." || e.key === "," || e.key === "!" || e.key === "?") {
      const target = e.currentTarget;
      const selectionStart = target.selectionStart;
      const val = target.value;
      const textBeforeCursor = val.substring(0, selectionStart);
      
      // Get last typed word before cursor
      const words = textBeforeCursor.split(/[\s.,!?]+/);
      const lastWord = words[words.length - 1];
      const normalizedLastWord = lastWord.toLowerCase();

      if (normalizedLastWord) {
        // Query TensorFlow sequence classifier first
        let prediction = null;
        if (enableTfHybrid && tfModelRef.current) {
          const threshold = tfErrorSensitivity === "strict" ? 0.85 : tfErrorSensitivity === "medium" ? 0.70 : 0.50;
          prediction = tfModelRef.current.predict(normalizedLastWord, threshold);
        }

        const replacement = prediction ? prediction.correct : INSTANT_AUTOCORRECTS[normalizedLastWord];
        
        if (replacement && replacement.toLowerCase() !== normalizedLastWord) {
          // Preserve case if capitalized
          const finalReplacement = lastWord[0] === lastWord[0].toUpperCase()
            ? replacement[0].toUpperCase() + replacement.slice(1)
            : replacement;

          const startIdx = textBeforeCursor.lastIndexOf(lastWord);
          if (startIdx !== -1) {
            const newVal = val.substring(0, startIdx) + finalReplacement + val.substring(startIdx + lastWord.length);
            setText(newVal);

            // Restore cursor position precisely plus length difference
            const diff = finalReplacement.length - lastWord.length;
            setTimeout(() => {
              if (editorRef.current) {
                editorRef.current.selectionStart = selectionStart + diff;
                editorRef.current.selectionEnd = selectionStart + diff;
              }
            }, 0);

            // Trigger neat feedback toast
            const originStr = prediction ? "TensorFlow.js Neural Net" : "Aesthetic Engine";
            showToast(`Autocorrected by ${originStr}: "${lastWord}" ➞ "${finalReplacement}"`);
          }
        }
      }
    }
  };

  // Toast dispatch
  const showToast = (message: string) => {
    if (toastTimer) clearTimeout(toastTimer);
    setLastAutocorrectToast(message);
    const id = setTimeout(() => {
      setLastAutocorrectToast(null);
    }, 4500);
    setToastTimer(id);
  };

  // Handle accepting 1-click suggestions on click
  const acceptCorrection = (correction: Correction) => {
    const { original, replacement, offset, length } = correction;
    
    // Find correction in current text using matching string block or offset
    let targetIdx = text.indexOf(original, Math.max(0, offset - 15));
    if (targetIdx === -1) {
      targetIdx = text.indexOf(original);
    }

    if (targetIdx !== -1) {
      const updatedText = text.substring(0, targetIdx) + replacement + text.substring(targetIdx + original.length);
      setText(updatedText);
      setCorrections(prev => prev.filter(c => c.id !== correction.id));
      showToast(`Applied correction: "${original}" ➞ "${replacement}"`);
    } else {
      // Direct replacement as fallback
      const updatedText = text.replace(original, replacement);
      setText(updatedText);
      setCorrections(prev => prev.filter(c => c.id !== correction.id));
    }
    setActiveCorrectionId(null);
  };

  // Dismiss a suggestion
  const ignoreCorrection = (id: string) => {
    setCorrections(prev => prev.filter(c => c.id !== id));
    setActiveCorrectionId(null);
  };

  // Accept all suggestions in one click
  const acceptAllCorrections = () => {
    if (corrections.length === 0) return;
    
    // Sort corrections descending by offset to avoid shifting index bugs
    const sorted = [...corrections].sort((a, b) => b.offset - a.offset);
    let updatedText = text;

    sorted.forEach(corr => {
      let idx = updatedText.indexOf(corr.original, Math.max(0, corr.offset - 10));
      if (idx === -1) idx = updatedText.indexOf(corr.original);
      if (idx !== -1) {
        updatedText = updatedText.substring(0, idx) + corr.replacement + updatedText.substring(idx + corr.original.length);
      }
    });

    setText(updatedText);
    setCorrections([]);
    showToast(`Polished draft! All suggestions accepted.`);
  };

  // Speech syntheses tool
  const speakText = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      if (language !== "auto") {
        const voiceLangMap: Record<string, string> = {
          "English": "en-US",
          "Spanish": "es-ES",
          "French": "fr-FR",
          "German": "de-DE",
          "Japanese": "ja-JP"
        };
        utterance.lang = voiceLangMap[language] || "en-US";
      } else {
        utterance.lang = "en-US";
      }
      
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech option not fully supported in this browser container.");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(text);
    showToast("Copied draft to clipboard!");
  };

  const clearText = () => {
    setText("");
    setCorrections([]);
  };

  // Get colors and styling details for correction types (monochromatic professional theme)
  const getTypeColors = (type: string) => {
    switch (type) {
      case "spelling": 
        return { 
          bg: "bg-white/10 text-white border-white/20", 
          glow: "shadow-[0_0_12px_rgba(255,255,255,0.06)]", 
          accent: "bg-white", 
          label: "Spelling" 
        };
      case "grammar": 
        return { 
          bg: "bg-zinc-200/10 text-zinc-300 border-zinc-200/20", 
          glow: "shadow-[0_0_12px_rgba(255,255,255,0.04)]", 
          accent: "bg-zinc-400", 
          label: "Grammar" 
        };
      case "punctuation": 
        return { 
          bg: "bg-zinc-400/10 text-zinc-400 border-zinc-400/20", 
          glow: "shadow-[0_0_12px_rgba(255,255,255,0.03)]", 
          accent: "bg-zinc-500", 
          label: "Punctuation" 
        };
      case "tf": 
        return { 
          bg: "bg-zinc-350/10 text-zinc-300 border-zinc-350/20", 
          glow: "shadow-[0_0_12px_rgba(255,255,255,0.08)]", 
          accent: "bg-white", 
          label: "Neural Correction" 
        };
      case "fluency": 
      default:
        return { 
          bg: "bg-zinc-100/10 text-zinc-200 border-zinc-100/20", 
          glow: "shadow-[0_0_12px_rgba(255,255,255,0.05)]", 
          accent: "bg-zinc-300", 
          label: "Fluency" 
        };
    }
  };

  // Render text inside backdrop overlay with correction highlights
  const renderHighlightedText = () => {
    if (corrections.length === 0) return text;
    
    // Sort corrections strictly ascending by offset
    const sorted = [...corrections]
      .filter(c => c.offset >= 0 && c.offset + c.length <= text.length)
      .sort((a, b) => a.offset - b.offset);

    const result: React.ReactNode[] = [];
    let lastIndex = 0;

    for (let i = 0; i < sorted.length; i++) {
      const corr = sorted[i];

      // Avoid overlapping blocks
      if (corr.offset < lastIndex) continue;

      // Unhighlighted text before correction
      if (corr.offset > lastIndex) {
        result.push(text.substring(lastIndex, corr.offset));
      }

      // Determine class based on type
      let squiggleClass = "squiggle-fluency";
      if (corr.id.startsWith("tf-")) {
        squiggleClass = "squiggle-tf";
      } else {
        switch (corr.type) {
          case "spelling": squiggleClass = "squiggle-spelling"; break;
          case "grammar": squiggleClass = "squiggle-grammar"; break;
          case "punctuation": squiggleClass = "squiggle-punctuation"; break;
          case "fluency": squiggleClass = "squiggle-fluency"; break;
        }
      }

      // Highlighted block
      const targetText = text.substring(corr.offset, corr.offset + corr.length);
      result.push(
        <span 
          key={corr.id} 
          className={`${squiggleClass} font-sans transition-all duration-300 cursor-pointer`}
          onClick={() => setActiveCorrectionId(corr.id)}
        >
          {targetText}
        </span>
      );

      lastIndex = corr.offset + corr.length;
    }

    // Unhighlighted trailing text
    if (lastIndex < text.length) {
      result.push(text.substring(lastIndex));
    }

    // Synchronize height on new lines
    if (text.endsWith("\n")) {
      result.push("\n ");
    }

    return result;
  };

  // Mode Theme Class
  const modeThemeClass = 
    mode === WritingMode.PROFESSIONAL ? "theme-professional" :
    mode === WritingMode.CASUAL ? "theme-casual" :
    mode === WritingMode.ACADEMIC ? "theme-academic" :
    "theme-creative";

  // Calculate overall metrics grade average
  const avgScore = Math.round((metrics.accuracyScore + metrics.clarityScore + metrics.fluencyScore) / 3);

  return (
    <div className={`min-h-screen bg-[#000000] text-[#f4f4f5] font-sans antialiased relative overflow-hidden transition-all duration-700 ${modeThemeClass}`}>
      
      {/* Background drifting nebula orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        <div 
          className="absolute top-[-15%] left-[-15%] w-[60vw] h-[60vw] rounded-full filter blur-[150px] opacity-[0.06] animate-drift-1 transition-all duration-1000"
          style={{
            background: "radial-gradient(circle, rgba(var(--glow-color), 0.8) 0%, rgba(var(--glow-color-secondary), 0.2) 70%)"
          }}
        />
        <div 
          className="absolute bottom-[-15%] right-[-15%] w-[60vw] h-[60vw] rounded-full filter blur-[150px] opacity-[0.04] animate-drift-2 transition-all duration-1000"
          style={{
            background: "radial-gradient(circle, rgba(var(--glow-color-secondary), 0.8) 0%, rgba(var(--glow-color), 0.2) 70%)"
          }}
        />
      </div>

      {/* Floating Instant Feedback Toast */}
      <AnimatePresence>
        {lastAutocorrectToast && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 glass-panel border border-white/15 text-white px-5 py-3.5 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.8)] flex items-center space-x-3"
          >
            <CheckCircle className="h-4 w-4 text-white shrink-0" />
            <span className="text-xs font-semibold tracking-wide">{lastAutocorrectToast}</span>
            <button 
              onClick={() => setLastAutocorrectToast(null)}
              className="text-zinc-450 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern Glass Header */}
      <header className="relative z-10 bg-black/60 border-b border-white/10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 bg-gradient-to-br from-white to-zinc-400 rounded-2xl border border-white/10 shadow-[inset_0_2px_4px_rgba(255,255,255,0.4)] flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-glow-gradient opacity-10" />
              <Sparkles className="h-5 w-5 text-black animate-pulse relative z-10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight font-display bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
                  AutoCorrect AI
                </h1>
              </div>
              <p className="text-[11px] text-zinc-450 font-medium tracking-wide">
                Contextual Writing Assistant
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 self-end sm:self-auto">
            {/* Live Indicator light */}
            <div className="flex items-center gap-2 bg-zinc-900/80 px-3 py-1.5 rounded-xl border border-white/5 text-[10.5px] font-bold text-zinc-400 shadow-inner">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <span>Engines Operational</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        
        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left side: Interactive Workspace */}
            <div className="lg:col-span-8 flex flex-col space-y-6">
              
              {/* Toolbar Actions */}
              <div className="glass-panel rounded-3xl p-5 border border-white/10 shadow-xl flex flex-wrap gap-5 items-center justify-between">
                
                {/* Stylistic Writing Modes selection */}
                <div className="flex flex-col space-y-2">
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center space-x-1.5">
                    <Sliders className="h-3 w-3 text-white" />
                    <span>Writing Tone Style</span>
                  </span>
                  <div className="flex items-center space-x-1 bg-black/80 p-1 rounded-2xl border border-white/10 relative">
                    {(Object.values(WritingMode) as WritingMode[]).map((m) => (
                      <button
                        key={m}
                        onClick={() => setMode(m)}
                        className="relative px-3.5 py-2 rounded-xl text-xs font-semibold capitalize transition-all duration-300 cursor-pointer z-10"
                      >
                        <span className={mode === m ? "text-black" : "text-zinc-400 hover:text-zinc-200"}>
                          {m}
                        </span>
                        {mode === m && (
                          <motion.div
                            layoutId="activeMode"
                            className="absolute inset-0 bg-gradient-to-r from-white to-zinc-200 rounded-xl -z-10 shadow-md shadow-white/10"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Settings & Selection details */}
                <div className="flex flex-wrap items-center gap-4">
                  
                  {/* Language Selector */}
                  <div className="flex flex-col space-y-2">
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center space-x-1.5">
                      <Languages className="h-3 w-3 text-white" />
                      <span>Language</span>
                    </span>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-zinc-900 border border-white/10 text-zinc-200 text-xs font-semibold px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-white transition-all cursor-pointer shadow-inner"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code} className="bg-black">
                          {lang.flag} {lang.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Toggle Instant Autocorrect */}
                  <div className="flex flex-col space-y-2">
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      Spacebar Hotkey
                    </span>
                    <button
                      onClick={() => setEnableInstantAutocorrect(!enableInstantAutocorrect)}
                      className={`flex items-center space-x-2 px-3.5 py-2 border rounded-xl text-xs font-semibold transition-all duration-300 cursor-pointer ${
                        enableInstantAutocorrect
                          ? "bg-white text-black border-white shadow-md shadow-white/5"
                          : "bg-zinc-900 text-zinc-500 border-white/5 hover:border-white/10"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${enableInstantAutocorrect ? "bg-black animate-pulse" : "bg-zinc-600"}`} />
                      <span>{enableInstantAutocorrect ? "Autocorrect ON" : "Autocorrect OFF"}</span>
                    </button>
                  </div>

                </div>
              </div>

              {/* The Text Editor Box */}
              <div className="relative glass-panel rounded-3xl overflow-hidden border border-white/10 shadow-2xl focus-within:border-white/30 focus-within:shadow-[0_0_30px_rgba(255,255,255,0.06)] transition-all duration-300">
                
                {/* Editor Header Details */}
                <div className="px-6 py-4.5 border-b border-white/10 flex items-center justify-between bg-black/60 backdrop-blur-md">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-white" />
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      Document Workspace
                    </span>
                    {isAnalyzing ? (
                      <span className="text-[10px] text-white font-semibold animate-pulse flex items-center space-x-1.5 bg-white/10 border border-white/20 px-2 py-0.5 rounded-full">
                        <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                        <span>Evaluating text...</span>
                      </span>
                    ) : (
                      <span className="text-[9px] text-zinc-550 font-medium">
                        (Typing Auto-check Active)
                      </span>
                    )}
                  </div>

                  {detectedLang && language === "auto" && (
                    <div className="text-[10px] font-bold text-zinc-400 bg-zinc-900 border border-white/10 px-2.5 py-1 rounded-xl shadow-inner">
                      Detected: <span className="text-white">{detectedLang}</span>
                    </div>
                  )}
                </div>

                {/* Mirrored Double Layer Canvas */}
                <div className="relative min-h-[380px] font-sans">
                  {/* Backdrop Div (Matches Textarea Layout Perfectly) */}
                  <div 
                    ref={backdropRef}
                    className="editor-backdrop select-none whitespace-pre-wrap break-words leading-relaxed text-transparent text-sm p-6 font-sans"
                  >
                    {renderHighlightedText()}
                  </div>

                  {/* Top Interactive Textarea */}
                  <textarea
                    ref={editorRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onScroll={handleScroll}
                    onSelect={handleTextareaSelect}
                    placeholder="Provide your text here or type casually to monitor suggestions..."
                    className="editor-textarea min-h-[380px] p-6 text-sm bg-transparent resize-none border-0 focus:outline-none focus:ring-0 leading-relaxed text-zinc-100 font-sans absolute top-0 left-0 w-full h-full"
                    spellCheck={false}
                  />
                </div>

                {/* Bottom Stats & Utilities bar */}
                <div className="px-6 py-4.5 border-t border-white/10 bg-black/60 backdrop-blur-md flex flex-wrap gap-4 items-center justify-between">
                  <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-400">
                    <div className="flex items-center space-x-1.5 bg-zinc-900/60 border border-white/10 px-3 py-1.5 rounded-xl shadow-inner">
                      <span className="text-zinc-500 font-bold">Chars</span>
                      <span className="text-zinc-100 font-mono">{charCount}</span>
                    </div>
                    <div className="flex items-center space-x-1.5 bg-zinc-900/60 border border-white/10 px-3 py-1.5 rounded-xl shadow-inner">
                      <span className="text-zinc-500 font-bold">Words</span>
                      <span className="text-zinc-100 font-mono">{wordCount}</span>
                    </div>
                    {corrections.length > 0 && (
                      <div className="flex items-center space-x-1.5 bg-white/10 border border-white/20 text-white px-3 py-1.5 rounded-xl shadow-sm">
                        <span className="font-bold">Corrections Desk</span>
                        <span className="font-mono">{corrections.length}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Speak Button */}
                    <button
                      onClick={speakText}
                      disabled={!text}
                      title="Listen to draft"
                      className="p-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 disabled:opacity-30 rounded-xl transition-all border border-white/10 shadow-inner cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>

                    {/* Copy Button */}
                    <button
                      onClick={copyToClipboard}
                      disabled={!text}
                      title="Copy content"
                      className="p-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 disabled:opacity-30 rounded-xl transition-all border border-white/10 shadow-inner cursor-pointer"
                    >
                      <Copy className="h-4 w-4" />
                    </button>

                    {/* Clear Button */}
                    <button
                      onClick={clearText}
                      disabled={!text}
                      title="Clear editor"
                      className="p-2.5 bg-zinc-900 hover:bg-zinc-800/50 hover:text-white text-zinc-500 disabled:opacity-30 rounded-xl transition-all border border-white/10 shadow-inner cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    {/* Force check Button */}
                    <button
                      onClick={triggerAiCheck}
                      disabled={isAnalyzing}
                      className="flex items-center space-x-1.5 px-4 py-2.5 bg-white hover:bg-zinc-200 text-black disabled:opacity-50 font-bold text-xs rounded-xl transition-all active:scale-95 shadow-[0_4px_12px_rgba(255,255,255,0.15)] cursor-pointer"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isAnalyzing ? "animate-spin" : ""}`} />
                      <span>Re-Analyze</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* Informative tips box */}
              <div className="glass-panel rounded-3xl p-5 border border-white/10 flex items-start space-x-3.5">
                <Info className="h-5 w-5 text-white shrink-0 mt-0.5" />
                <div className="text-[11.5px] text-zinc-450 leading-relaxed font-medium">
                  <span className="font-bold text-zinc-200">💡 Dynamic Writing System:</span> You are currently editing in <span className="font-bold text-white bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-[10px] uppercase font-mono">{mode} Mode</span>. Words containing spelling, grammar, punctuation, or fluency issues are underlined in real time. Click highlighted segments inside the editor to highlight suggestions, or fine-tune accuracy boundaries in the settings panel.
                </div>
              </div>

            </div>

            {/* Right side: Detailed Suggestions & Metrics */}
            <div className="lg:col-span-4 flex flex-col space-y-6">
              
              {/* Tab Toggles */}
              <div className="bg-black/60 backdrop-blur-md rounded-2xl shadow-inner border border-white/10 p-1 flex items-center gap-1 relative z-10">
                {(["suggestions", "metrics", "settings"] as const).map((tab) => {
                  const isTabActive = selectedSidebarTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setSelectedSidebarTab(tab)}
                      className="relative flex-1 py-2 text-center rounded-xl text-xs font-bold transition-all cursor-pointer z-10 capitalize"
                    >
                      <span className={isTabActive ? "text-white" : "text-zinc-400 hover:text-zinc-200"}>
                        {tab === "settings" ? "ML Settings" : tab}
                      </span>
                      {isTabActive && (
                        <motion.div
                          layoutId="activeSidebarTab"
                          className="absolute inset-0 bg-zinc-900 border border-white/10 rounded-xl -z-10 shadow"
                          transition={{ type: "spring", stiffness: 400, damping: 33 }}
                        />
                      )}
                      {tab === "suggestions" && corrections.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-white text-black font-extrabold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-black">
                          {corrections.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Sidebar Content Render */}
              <div className="glass-panel rounded-3xl p-6 border border-white/10 min-h-[480px] flex flex-col">
                
                {/* Tab 1: Detailed Suggestions */}
                {selectedSidebarTab === "suggestions" && (
                  <div className="flex flex-col flex-1 h-full">
                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                      <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                        <span>Corrections Desk</span>
                        <span className="text-[10px] text-zinc-450 font-bold bg-zinc-900 border border-white/10 px-2 py-0.5 rounded-full">
                          {corrections.length} open
                        </span>
                      </h3>
                      
                      {corrections.length > 0 && (
                        <button
                          onClick={acceptAllCorrections}
                          className="text-[11px] font-bold text-white hover:underline flex items-center space-x-1 cursor-pointer transition-colors"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Accept All</span>
                        </button>
                      )}
                    </div>

                    {analysisError && (
                      <div className="p-4 bg-zinc-900 border border-white/10 text-zinc-350 rounded-2xl flex items-start space-x-2.5 mb-4 shadow-sm">
                        <AlertCircle className="h-4.5 w-4.5 text-zinc-400 shrink-0 mt-0.5" />
                        <div className="text-xs font-semibold leading-relaxed">
                          <span className="font-bold">Offline:</span> {analysisError}. Defaulted to TensorFlow client.
                        </div>
                      </div>
                    )}

                    <div className="flex-1 overflow-y-auto space-y-4 max-h-[460px] pr-1 scrollbar-thin">
                      <AnimatePresence initial={false}>
                        {corrections.length === 0 ? (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex flex-col items-center justify-center py-20 text-center space-y-3.5"
                          >
                            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shadow-inner relative overflow-hidden">
                              <div className="absolute inset-0 bg-glow-gradient opacity-10" />
                              <Check className="h-5 w-5 text-white relative z-10" />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-white">Document Polished</h4>
                              <p className="text-[11px] text-zinc-450 mt-1 max-w-[210px] leading-normal font-medium">
                                Everything looks spotless! Your grammar, spelling, and pacing match the setting.
                              </p>
                            </div>
                          </motion.div>
                        ) : (
                          corrections.map((corr) => {
                            const conf = getTypeColors(corr.type);
                            const isActive = activeCorrectionId === corr.id;
                            
                            return (
                              <motion.div
                                key={corr.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -30 }}
                                layout
                                className={`p-4 rounded-2xl border transition-all duration-300 relative flex flex-col space-y-3 shadow-sm ${
                                  isActive
                                    ? "bg-zinc-900/80 border-white/35 ring-1 ring-white/15 shadow-[0_0_20px_rgba(255,255,255,0.06)]"
                                    : "bg-zinc-950/40 border-white/5 hover:bg-zinc-900/50 hover:border-white/15"
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-full border ${conf.bg} ${conf.glow}`}>
                                    {conf.label}
                                  </span>
                                  <button
                                    onClick={() => ignoreCorrection(corr.id)}
                                    className="text-zinc-500 hover:text-zinc-350 transition-colors cursor-pointer"
                                    title="Ignore"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                <div className="flex items-center flex-wrap gap-2 text-xs">
                                  <span className="line-through bg-zinc-900 text-zinc-450 border border-white/10 font-mono px-2 py-0.5 rounded-lg">
                                    {corr.original}
                                  </span>
                                  <ArrowRight className="h-3.5 w-3.5 text-zinc-500" />
                                  <span className="bg-white text-black border border-white font-bold px-2 py-0.5 rounded-lg shadow-sm">
                                    {corr.replacement}
                                  </span>
                                </div>

                                <p className="text-[11px] text-zinc-400 leading-relaxed italic font-medium">
                                  "{corr.explanation}"
                                </p>

                                <div className="flex items-center justify-end pt-2 border-t border-white/10">
                                  <button
                                    onClick={() => acceptCorrection(corr)}
                                    className="px-3 py-1.5 bg-white hover:bg-zinc-200 text-black font-extrabold text-[10px] rounded-lg shadow-[0_2px_6px_rgba(255,255,255,0.15)] flex items-center space-x-1 cursor-pointer transition-all"
                                  >
                                    <Check className="h-3 w-3" />
                                    <span>Apply suggestion</span>
                                  </button>
                                </div>
                              </motion.div>
                            );
                          })
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {/* Tab 2: High-Tech Document Metrics */}
                {selectedSidebarTab === "metrics" && (
                  <div className="flex flex-col flex-1 justify-between h-full">
                    <div>
                      <h3 className="text-sm font-bold text-white pb-4 mb-4.5 border-b border-white/10 flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4 text-white" />
                        <span>Writing Grade Report</span>
                      </h3>

                      {/* Concentric Progress Gauge */}
                      <div className="relative flex justify-center items-center py-6">
                        <svg className="w-48 h-48 transform -rotate-90">
                          {/* Inner gray background rings */}
                          <circle cx="96" cy="96" r="75" className="stroke-zinc-900" strokeWidth="8" fill="none" />
                          <circle cx="96" cy="96" r="58" className="stroke-zinc-900" strokeWidth="8" fill="none" />
                          <circle cx="96" cy="96" r="41" className="stroke-zinc-900" strokeWidth="8" fill="none" />

                          {/* Outer Accuracy ring */}
                          <motion.circle 
                            cx="96" 
                            cy="96" 
                            r="75" 
                            className="stroke-white" 
                            strokeWidth="8" 
                            fill="none" 
                            strokeLinecap="round"
                            initial={{ strokeDasharray: "471", strokeDashoffset: "471" }}
                            animate={{ strokeDashoffset: `${471 - (471 * metrics.accuracyScore) / 100}` }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            style={{ strokeDasharray: "471" }}
                          />

                          {/* Middle Clarity ring */}
                          <motion.circle 
                            cx="96" 
                            cy="96" 
                            r="58" 
                            className="stroke-zinc-400" 
                            strokeWidth="8" 
                            fill="none" 
                            strokeLinecap="round"
                            initial={{ strokeDasharray: "364", strokeDashoffset: "364" }}
                            animate={{ strokeDashoffset: `${364 - (364 * metrics.clarityScore) / 100}` }}
                            transition={{ duration: 1.2, delay: 0.15, ease: "easeOut" }}
                            style={{ strokeDasharray: "364" }}
                          />

                          {/* Inner Fluency ring */}
                          <motion.circle 
                            cx="96" 
                            cy="96" 
                            r="41" 
                            className="stroke-zinc-700" 
                            strokeWidth="8" 
                            fill="none" 
                            strokeLinecap="round"
                            initial={{ strokeDasharray: "257", strokeDashoffset: "257" }}
                            animate={{ strokeDashoffset: `${257 - (257 * metrics.fluencyScore) / 100}` }}
                            transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
                            style={{ strokeDasharray: "257" }}
                          />
                        </svg>
                        
                        <div className="absolute flex flex-col items-center justify-center text-center">
                          <span className="text-3xl font-black tracking-tight text-white text-glow">
                            {avgScore}%
                          </span>
                          <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">
                            Overall Score
                          </span>
                        </div>
                      </div>

                      {/* Score breakdown metrics list */}
                      <div className="space-y-4 mt-6">
                        
                        {/* Accuracy */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-semibold text-zinc-350">
                            <span className="flex items-center space-x-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-white shrink-0" />
                              <span>Correctness &amp; Accuracy</span>
                            </span>
                            <span className="text-white font-bold">{metrics.accuracyScore}%</span>
                          </div>
                        </div>

                        {/* Clarity */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-semibold text-zinc-350">
                            <span className="flex items-center space-x-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 shrink-0" />
                              <span>Readability &amp; Vocabulary</span>
                            </span>
                            <span className="text-zinc-300 font-bold">{metrics.clarityScore}%</span>
                          </div>
                        </div>

                        {/* Fluency */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-semibold text-zinc-350">
                            <span className="flex items-center space-x-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-zinc-700 shrink-0" />
                              <span>Acoustic Phrasing &amp; Fluency</span>
                            </span>
                            <span className="text-zinc-450 font-bold">{metrics.fluencyScore}%</span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Consolidated Feedback paragraph */}
                    <div className="bg-white/5 border border-white/10 p-4.5 rounded-2xl mt-8 flex items-start space-x-3 shadow-inner">
                      <Sparkles className="h-4.5 w-4.5 text-white shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-[11px] font-bold text-white">AI Evaluation Feedback</h4>
                        <p className="text-[11px] text-zinc-400 font-semibold leading-relaxed mt-1">
                          {metrics.overallFeedback}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                  {/* Tab 3: TensorFlow & ML Configurations */}
                {selectedSidebarTab === "settings" && (
                  <div className="flex flex-col flex-1 justify-between h-full">
                    <div className="space-y-5">
                      <div className="border-b border-white/10 pb-4 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                          <Sliders className="h-4 w-4 text-white" />
                          <span>AI Preference Panel</span>
                        </h3>
                        <span className="text-[9px] font-black text-white bg-zinc-900 border border-white/10 px-2 py-0.5 rounded-full uppercase font-mono shadow-inner">
                          TFJS Core
                        </span>
                      </div>

                      {/* Sensitivity selector */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-zinc-300 flex items-center justify-between">
                          <span>Typo Boundary Sensitivity</span>
                          <span className="text-[10px] text-white font-bold uppercase bg-zinc-900 px-2.5 py-0.5 rounded-lg border border-white/10">
                            {tfErrorSensitivity}
                          </span>
                        </label>
                        <div className="grid grid-cols-3 gap-1 bg-zinc-950 p-1 rounded-xl border border-white/10 relative">
                          {(["low", "medium", "strict"] as const).map((sens) => (
                            <button
                              key={sens}
                              onClick={() => setTfErrorSensitivity(sens)}
                              className={`py-1.5 text-[11px] font-bold rounded-lg transition-all capitalize cursor-pointer ${
                                tfErrorSensitivity === sens
                                  ? "bg-white text-black shadow-md shadow-white/5 font-semibold"
                                  : "text-zinc-500 hover:text-zinc-350"
                              }`}
                            >
                              {sens}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* On-device Neural Net calibration controls */}
                      <div className="space-y-4 bg-black/40 p-4.5 rounded-2xl border border-white/10 shadow-inner">
                        <div className="flex items-center justify-between text-xs font-bold text-white">
                          <span className="flex items-center space-x-2">
                            <Cpu className="h-4 w-4 text-white" />
                            <span>Client Neural Network</span>
                          </span>
                          <span className={`w-2 h-2 rounded-full ${tfModelTrained ? "bg-white animate-pulse" : "bg-zinc-650"}`} />
                        </div>

                        <div className="space-y-4 pt-1 text-[11px]">
                          {/* Epoch selection slider */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-bold text-zinc-450">
                              <span>Training Loops</span>
                              <span className="text-white font-mono">{tfEpochs} Epochs</span>
                            </div>
                            <input
                              type="range"
                              min="10"
                              max="120"
                              step="5"
                              value={tfEpochs}
                              onChange={(e) => setTfEpochs(Number(e.target.value))}
                              className="w-full accent-white h-1 bg-zinc-900 rounded cursor-pointer"
                            />
                          </div>

                          {/* Learning Rate slider */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-bold text-zinc-450">
                              <span>Learning Step</span>
                              <span className="text-white font-mono">{tfLearningRate}</span>
                            </div>
                            <input
                              type="range"
                              min="0.005"
                              max="0.10"
                              step="0.005"
                              value={tfLearningRate}
                              onChange={(e) => setTfLearningRate(Number(e.target.value))}
                              className="w-full accent-white h-1 bg-zinc-900 rounded cursor-pointer"
                            />
                          </div>
                        </div>

                        {/* Styled Terminal Log Box */}
                        {tfTrainingLogs.length > 0 && (
                          <div className="bg-black p-4 rounded-xl border border-white/10 space-y-2 font-mono text-[10px] text-zinc-300 relative overflow-hidden shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
                            <div className="absolute top-0 right-0 p-2 opacity-5 select-none font-bold text-3xl text-white">
                              SYS
                            </div>
                            
                            <div className="text-white font-bold border-b border-white/10 pb-2 uppercase tracking-wider text-[9px] flex justify-between items-center">
                              <span className="flex items-center gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${isTrainingTf ? "bg-white animate-ping" : "bg-zinc-500"}`} />
                                <span>{isTrainingTf ? "Optimizing weights..." : "Calibration complete"}</span>
                              </span>
                              <span className="text-zinc-500">Loss / Epoch Curve</span>
                            </div>
                            
                            <div className="max-h-[90px] overflow-y-auto space-y-1.5 select-text scrollbar-none pr-1">
                              {tfTrainingLogs.map((log, i) => (
                                <motion.div 
                                  key={i} 
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  className="flex justify-between hover:bg-white/5 px-2 py-0.5 rounded transition-colors"
                                >
                                  <span className="text-zinc-400">epoch_{log.epoch.toString().padStart(3, '0')}:</span>
                                  <span className="text-right">
                                    loss=<strong className="text-white font-bold">{log.loss.toFixed(4)}</strong> acc=<strong className="text-zinc-300 font-bold">{(log.accuracy * 100).toFixed(0)}%</strong>
                                  </span>
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Train model trigger */}
                        <button
                          onClick={runFullTfTraining}
                          disabled={isTrainingTf}
                          className={`w-full py-2.5 rounded-xl text-xs font-bold text-black transition-all shadow-md flex items-center justify-center space-x-1.5 cursor-pointer ${
                            isTrainingTf 
                              ? "bg-zinc-900 border border-white/10 text-zinc-600 cursor-not-allowed" 
                              : "bg-white hover:bg-zinc-200 shadow-[0_4px_12px_rgba(255,255,255,0.15)] active:scale-97"
                          }`}
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${isTrainingTf ? "animate-spin" : ""}`} />
                          <span>{isTrainingTf ? "Recalibrating..." : "Calibrate TensorFlow Model"}</span>
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-[9px] text-zinc-550 text-center pt-4 uppercase tracking-widest font-bold">
                      Local Inference Engine via TensorFlow.js
                    </div>
                  </div>
                )}

              </div>

            </div>
          </div>

      </main>
    </div>
  );
}
