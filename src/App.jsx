import { useState, useRef } from "react";

const RAPIDAPI_KEY = "ea186e5538msha2b50a553b381cfp12b6acjsn2d65344786e6";

const LANGUAGES = [
  { code: "es", name: "Spanish", native: "Español" },
  { code: "fr", name: "French", native: "Français" },
  { code: "de", name: "German", native: "Deutsch" },
  { code: "it", name: "Italian", native: "Italiano" },
  { code: "pt", name: "Portuguese", native: "Português" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ta", name: "Tamil", native: "தமிழ்" },
  { code: "ja", name: "Japanese", native: "日本語" },
  { code: "ko", name: "Korean", native: "한국어" },
  { code: "zh", name: "Chinese", native: "中文" },
  { code: "ar", name: "Arabic", native: "العربية" },
  { code: "ru", name: "Russian", native: "Русский" },
  { code: "tr", name: "Turkish", native: "Türkçe" },
  { code: "nl", name: "Dutch", native: "Nederlands" },
];


const WATERMARK_GLYPHS = ["Hola", "Bonjour", "こんにちは", "नमस्ते", "你好", "Ciao", "안녕", "Olá", "مرحبا", "Привет", "ನಮಸ್ಕಾರ"];

function Watermark() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {WATERMARK_GLYPHS.map((g, i) => {
        const top = (i * 37) % 100;
        const left = (i * 53) % 100;
        const size = 22 + ((i * 11) % 20);
        const rot = ((i * 29) % 24) - 12;
        return (
          <span
            key={g}
            className="absolute font-serif text-[#F4EFE3]"
            style={{
              top: `${top}%`,
              left: `${left}%`,
              fontSize: `${size}px`,
              opacity: 0.05,
              transform: `rotate(${rot}deg)`,
              whiteSpace: "nowrap",
            }}
          >
            {g}
          </span>
        );
      })}
    </div>
  );
}

function CompassIcon({ spinning }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`w-8 h-8 ${spinning ? "animate-spin" : ""}`}
      style={{ animationDuration: "1.4s" }}
    >
      <circle cx="32" cy="32" r="29" fill="none" stroke="#C9A227" strokeWidth="2" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#C9A227" strokeWidth="0.75" opacity="0.6" />
      {[...Array(12)].map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const x1 = 32 + Math.cos(a) * 26;
        const y1 = 32 + Math.sin(a) * 26;
        const x2 = 32 + Math.cos(a) * 29;
        const y2 = 32 + Math.sin(a) * 29;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C9A227" strokeWidth="1" opacity="0.7" />;
      })}
      <polygon points="32,10 37,32 32,54 27,32" fill="#C9A227" />
      <polygon points="32,10 37,32 32,32" fill="#E7C766" />
      <circle cx="32" cy="32" r="3" fill="#1F2A44" stroke="#C9A227" strokeWidth="1.5" />
    </svg>
  );
}

export default function TranslatorApp() {
  const [sourceText, setSourceText] = useState("");
  const [targetLang, setTargetLang] = useState("es");
  const [translated, setTranslated] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [stamped, setStamped] = useState(false);
  const textareaRef = useRef(null);

  const targetLanguage = LANGUAGES.find((l) => l.code === targetLang);

  async function handleTranslate() {
    setError("");
    setCopied(false);
    setStamped(false);

    const text = sourceText.trim();
    if (!text) {
      setError("Type something in English first.");
      return;
    }
    if (!RAPIDAPI_KEY || RAPIDAPI_KEY === "YOUR_RAPIDAPI_KEY_HERE") {
      setError("Set your RapidAPI key in the RAPIDAPI_KEY constant at the top of App.jsx.");
      return;
    }

    setLoading(true);
    setTranslated("");

    try {
      const response = await fetch(
        "https://rapid-translate-multi-traduction.p.rapidapi.com/t",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "X-RapidAPI-Key": RAPIDAPI_KEY,
            "X-RapidAPI-Host": "rapid-translate-multi-traduction.p.rapidapi.com",
          },
          body: JSON.stringify({
            from: "en",
            to: targetLang,
            q: text,
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error("That RapidAPI key was rejected. Check it's correct and subscribed to this API.");
        }
        if (response.status === 429) {
          throw new Error("Rate limit reached on your RapidAPI plan. Wait a moment and try again.");
        }
        throw new Error(`Translation failed (status ${response.status}).`);
      }

      const data = await response.json();
      const result = Array.isArray(data) ? data[0] : data;
      if (!result || typeof result !== "string") {
        throw new Error("Received an unexpected response from the translation service.");
      }
      setTranslated(result);
      setStamped(true);
    } catch (err) {
      setError(err.message || "Something went wrong while translating.");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!translated) return;
    navigator.clipboard?.writeText(translated).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  function handleClear() {
    setSourceText("");
    setTranslated("");
    setError("");
    setStamped(false);
    textareaRef.current?.focus();
  }

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8 relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, #1B2438 0%, #232F4A 55%, #1B2438 100%)" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,500&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap');
        .font-display { font-family: 'Fraunces', serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
      `}</style>

      <Watermark />

      <div className="relative w-full max-w-4xl font-body">
     
        <div className="text-center mb-6 sm:mb-8">
          <p className="font-mono text-[11px] tracking-[0.35em] text-[#C9A227] mb-2 uppercase">
            English &rarr; Anywhere
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#F4EFE3] italic">
            The Translator's Desk
          </h1>
          <p className="text-[#9AA4BF] text-sm mt-2">
            Write in English. Read it back in the language you choose.
          </p>
        </div>

       
        <div className="rounded-2xl shadow-2xl overflow-hidden border border-[#3A466B]">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] bg-[#F4EFE3]">
           
            <div className="p-5 sm:p-7 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#6B7280]">
                  English
                </span>
                <span className="font-mono text-[11px] text-[#9CA3AF]">
                  {sourceText.length} chars
                </span>
              </div>
              <textarea
                ref={textareaRef}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="Type or paste your English text here…"
                className="flex-1 min-h-[160px] resize-none bg-transparent outline-none text-[#1F2A44] font-display text-lg leading-relaxed placeholder:text-[#B7AE9A] placeholder:font-body placeholder:text-base"
              />
              <div className="flex gap-2 mt-3">
                <button
                  onClick={handleClear}
                  className="text-xs font-mono uppercase tracking-wider text-[#8A8F98] hover:text-[#1F2A44] transition-colors px-2 py-1"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Center dial */}
            <div className="flex md:flex-col items-center justify-center gap-3 py-2 md:py-0 md:px-5 bg-[#F4EFE3] md:bg-transparent relative">
              <div className="hidden md:block absolute inset-y-0 left-0 w-px bg-[#D9D0BB]" />
              <div className="hidden md:block absolute inset-y-0 right-0 w-px bg-[#D9D0BB]" />
              <button
                onClick={handleTranslate}
                disabled={loading}
                aria-label="Translate"
                className="group relative flex items-center justify-center w-16 h-16 rounded-full bg-[#1F2A44] border-2 border-[#C9A227] shadow-lg hover:scale-105 active:scale-95 transition-transform disabled:opacity-70 disabled:hover:scale-100"
                title="Translate"
              >
                <CompassIcon spinning={loading} />
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8A8F98] md:text-[#6B7280]">
                {loading ? "Working" : "Translate"}
              </span>
            </div>

            {/* Target panel */}
            <div className="p-5 sm:p-7 flex flex-col bg-[#EFE9DA]">
              <div className="flex items-center justify-between mb-3 gap-3">
                <select
                  value={targetLang}
                  onChange={(e) => {
                    setTargetLang(e.target.value);
                    setTranslated("");
                    setStamped(false);
                  }}
                  className="font-mono text-[11px] tracking-[0.15em] uppercase text-[#1F2A44] bg-transparent border border-[#C9BE9F] rounded px-2 py-1 outline-none focus:border-[#C9A227] cursor-pointer"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name} · {l.native}
                    </option>
                  ))}
                </select>
                {translated && (
                  <button
                    onClick={handleCopy}
                    className="text-xs font-mono uppercase tracking-wider text-[#8A8F98] hover:text-[#1F2A44] transition-colors whitespace-nowrap"
                  >
                    {copied ? "Copied ✓" : "Copy"}
                  </button>
                )}
              </div>
              <div className="flex-1 min-h-[160px] relative">
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-mono text-xs text-[#9CA3AF] tracking-wide animate-pulse">
                      translating…
                    </span>
                  </div>
                )}
                {!loading && translated && (
                  <p className="font-display text-lg leading-relaxed text-[#1F2A44]">
                    {translated}
                  </p>
                )}
                {!loading && !translated && !error && (
                  <p className="text-[#B7AE9A] text-sm italic font-display">
                    Your {targetLanguage?.name} translation will appear here.
                  </p>
                )}
                {stamped && !loading && (
                  <div
                    className="absolute -top-1 right-0 rotate-6 border-2 border-[#8B3A3A] text-[#8B3A3A] text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded opacity-70"
                    style={{ userSelect: "none" }}
                  >
                    Translated
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Error strip */}
          {error && (
            <div className="bg-[#3A1F1F] border-t border-[#5C2E2E] px-5 sm:px-7 py-3">
              <p className="text-[#F2B8B8] text-sm font-body">{error}</p>
            </div>
          )}

        </div>

        <p className="text-center text-[#5C6788] text-xs mt-6 font-mono">
          en → {targetLang} ·
        </p>
      </div>
    </div>
  );
}