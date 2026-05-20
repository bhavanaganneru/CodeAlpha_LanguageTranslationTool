import React from "react";
import { Sparkles, HelpCircle, Loader2 } from "lucide-react";

interface ToneIndicatorProps {
  tone: string;
  explanation: string;
  confidence: number;
  isLoading: boolean;
  isSimulated?: boolean;
}

export default function ToneIndicator({
  tone,
  explanation,
  confidence,
  isLoading,
  isSimulated = false,
}: ToneIndicatorProps) {
  if (isLoading) {
    return (
      <div className="flex h-[116px] w-full flex-col justify-center rounded-xl border border-zinc-900 bg-zinc-900/40 p-4.5 animate-pulse" id="tone-detector-loading">
        <div className="flex items-center gap-2 mb-3">
          <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
          <div className="h-4 w-28 rounded bg-zinc-800"></div>
        </div>
        <div className="h-3 w-5/6 rounded bg-zinc-800 mb-2"></div>
        <div className="h-3 w-4/6 rounded bg-zinc-800"></div>
      </div>
    );
  }

  if (!tone) {
    return (
      <div className="flex h-[116px] w-full flex-col justify-center items-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/20 p-4 text-center text-zinc-500" id="tone-detector-empty">
        <HelpCircle className="h-5 w-5 mb-1.5 text-zinc-600" />
        <p className="text-xs">Type text and translate to trigger automated tone detection</p>
      </div>
    );
  }

  const normalizedTone = tone.trim().toLowerCase();
  
  let toneStyles = {
    badge: "bg-zinc-800 text-zinc-300 border-zinc-700/60",
    textClass: "text-zinc-300",
    accentBg: "bg-zinc-500"
  };

  if (normalizedTone.includes("formal")) {
    toneStyles = {
      badge: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
      textClass: "text-indigo-400",
      accentBg: "bg-indigo-500"
    };
  } else if (normalizedTone.includes("casual")) {
    toneStyles = {
      badge: "bg-amber-500/10 text-amber-300 border-amber-500/20",
      textClass: "text-amber-400",
      accentBg: "bg-amber-500"
    };
  } else if (normalizedTone.includes("neutral")) {
    toneStyles = {
      badge: "bg-teal-500/10 text-teal-300 border-teal-500/20",
      textClass: "text-teal-400",
      accentBg: "bg-teal-500"
    };
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4.5 shadow-lg backdrop-blur-sm" id="tone-detector-widget">
      {/* Decorative gradient corner */}
      <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-violet-500/5 to-transparent rounded-bl-full pointer-events-none" />

      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-violet-400" />
          <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">Tone Detector</span>
        </div>
        
        <div className="flex items-center gap-2">
          {isSimulated && (
            <span className="rounded-full bg-zinc-850 px-2 py-0.5 text-[10px] text-zinc-500">
              Demo Key
            </span>
          )}
          <span className="text-[10px] text-zinc-500 font-mono">
            Confidence: {confidence}%
          </span>
          <div className="h-1.5 w-12 rounded-full bg-zinc-800 overflow-hidden">
            <div 
              className={`h-full ${toneStyles.accentBg}`} 
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <div className={`rounded-md border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${toneStyles.badge}`} id="detected-tone-badge">
            {tone}
          </div>
        </div>
        
        <p className="text-xs leading-relaxed text-zinc-300 font-normal">
          {explanation || "Linguistic traits suggest a balanced approach to formatting."}
        </p>
      </div>
    </div>
  );
}
