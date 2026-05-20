import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Globe, Search } from "lucide-react";
import { Language, LANGUAGES } from "../types";

interface LanguageDropdownProps {
  selectedCode: string;
  onChange: (code: string) => void;
  isSource?: boolean;
}

export default function LanguageDropdown({
  selectedCode,
  onChange,
  isSource = false,
}: LanguageDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLanguage = LANGUAGES.find((l) => l.code === selectedCode);

  const filteredLanguages = LANGUAGES.filter((l) =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative w-full sm:w-48" ref={dropdownRef} id={`lang-dropdown-${isSource ? "source" : "target"}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-11 w-full items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/90 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 shadow-md ring-offset-zinc-950 transition-colors hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
      >
        <span className="flex items-center gap-2 font-medium">
          {isSource && selectedCode === "auto" ? (
            <>
              <span className="text-violet-400">✨</span>
              <span>Auto-Detect</span>
            </>
          ) : (
            <>
              <span>{selectedLanguage?.flag || "🌐"}</span>
              <span>{selectedLanguage?.name || "Select"}</span>
            </>
          )}
        </span>
        <ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-1.5 z-50 w-full min-w-[200px] rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 shadow-xl animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="relative mb-1 flex items-center px-1">
            <Search className="absolute left-3 h-3.5 w-3.5 text-zinc-500" />
            <input
              type="text"
              placeholder="Search major languages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 w-full rounded-md bg-zinc-900 pl-8.5 pr-2.5 text-xs text-zinc-200 placeholder-zinc-500 outline-none border border-zinc-800/60 focus:border-violet-500/70"
            />
          </div>

          <div className="max-h-56 overflow-y-auto custom-scrollbar">
            {isSource && "auto".includes(searchQuery.toLowerCase()) && (
              <button
                type="button"
                onClick={() => {
                  onChange("auto");
                  setIsOpen(false);
                  setSearchQuery("");
                }}
                className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2.5 text-left text-xs transition-colors ${
                  selectedCode === "auto"
                    ? "bg-violet-600/20 text-violet-300 font-semibold"
                    : "text-zinc-300 hover:bg-zinc-900"
                }`}
              >
                <span className="text-violet-400">✨</span>
                <span>Auto-Detect Language</span>
              </button>
            )}

            {filteredLanguages.map((lang) => (
              <button
                type="button"
                key={lang.code}
                onClick={() => {
                  onChange(lang.code);
                  setIsOpen(false);
                  setSearchQuery("");
                }}
                className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2.5 text-left text-xs transition-colors ${
                  selectedCode === lang.code
                    ? "bg-violet-600/20 text-violet-300 font-semibold"
                    : "text-zinc-300 hover:bg-zinc-900"
                }`}
              >
                <span>{lang.flag}</span>
                <span>{lang.name}</span>
              </button>
            ))}

            {filteredLanguages.length === 0 && (
              <p className="px-2.5 py-3 text-center text-xs text-zinc-500">No results found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
