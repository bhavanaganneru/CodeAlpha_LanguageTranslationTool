import React from "react";
import { History, Trash2, Languages, ArrowRight } from "lucide-react";
import { HistoryItem, LANGUAGES } from "../types";

interface HistoryListProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClearAll: () => void;
  onDelete: (id: string) => void;
}

export default function HistoryList({
  items,
  onSelect,
  onClearAll,
  onDelete,
}: HistoryListProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/10 p-8 text-center text-zinc-500" id="history-empty">
        <History className="h-6 w-6 mb-2 text-zinc-650" />
        <p className="text-xs">No translation history yet</p>
        <p className="text-[10px] text-zinc-600 mt-1">Your recent translations will appear here.</p>
      </div>
    );
  }

  const getLangName = (code: string) => {
    if (code === "auto") return "Auto-Detect";
    return LANGUAGES.find((l) => l.code === code)?.name || code;
  };

  const getLangFlag = (code: string) => {
    return LANGUAGES.find((l) => l.code === code)?.flag || "🌐";
  };

  return (
    <div className="flex flex-col gap-3.5" id="history-container">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <History className="h-4 w-4 text-violet-400" />
          <h3 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">Recent Translation Logs</h3>
        </div>
        <button
          type="button"
          onClick={onClearAll}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-red-400 hover:bg-red-500/10 transition-colors"
          id="clear-all-history"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative flex flex-col justify-between rounded-lg border border-zinc-900 bg-zinc-950/40 p-3.5 transition-all hover:bg-zinc-900/40 hover:border-zinc-800 cursor-pointer"
            onClick={() => onSelect(item)}
            id={`history-item-${item.id}`}
          >
            <div className="flex items-center justify-between border-b border-zinc-900 pb-1.5 mb-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                <span className="flex items-center gap-1">
                  <span>{getLangFlag(item.sourceLang)}</span>
                  <span>{getLangName(item.sourceLang)}</span>
                </span>
                <ArrowRight className="h-3 w-3 text-zinc-600" />
                <span className="flex items-center gap-1">
                  <span>{getLangFlag(item.targetLang)}</span>
                  <span>{getLangName(item.targetLang)}</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                {item.tone && (
                  <span className="rounded bg-zinc-800/80 px-1.5 py-0.5 text-[9px] font-semibold text-zinc-400 uppercase tracking-wider">
                    {item.tone}
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  className="rounded p-1 text-zinc-550 opacity-0 group-hover:opacity-100 hover:text-red-400 hover:bg-zinc-800 transition-all"
                  id={`delete-history-${item.id}`}
                  title="Remove from history"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="line-clamp-2 text-xs text-zinc-300 font-normal">
                {item.text}
              </p>
              <p className="line-clamp-2 text-xs text-violet-300/90 font-normal border-l-2 border-violet-500/20 pl-2">
                {item.translatedText}
              </p>
            </div>

            <div className="mt-2 text-[9px] text-zinc-600 text-right">
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
