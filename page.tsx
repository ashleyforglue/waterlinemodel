"use client";

import { useState, useRef, useEffect } from "react";
import WaterlineDiagram from "./components/WaterlineDiagram";
import DiagnosisCard from "./components/DiagnosisCard";
import WelcomeScreen from "./components/WelcomeScreen";

type Layer = "structure" | "dynamics" | "interpersonal" | "individual";

interface Diagnosis {
  layer: Layer;
  confidence: "likely" | "clear";
  action: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  activeLayer?: Layer | null;
  diagnosis?: Diagnosis | null;
}

const OPENING: Message = {
  role: "assistant",
  content:
    "Tell me what's going on. What does the problem look like from where you're sitting?",
  activeLayer: null,
  diagnosis: null,
};

export default function Home() {
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([OPENING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeLayer, setActiveLayer] = useState<Layer | null>(null);
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const handleSubmit = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMessage: Message = { role: "user", content: trimmed };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setStreamingText("");

    const apiMessages = newMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));
        for (const line of lines) {
          const data = JSON.parse(line.slice(6));
          if (data.type === "delta") {
            setStreamingText((prev) => prev + data.text);
          } else if (data.type === "done") {
            let parsed: {
              message: string;
              activeLayer: Layer | null;
              diagnosis: Diagnosis | null;
            } | null = null;

            try {
              const jsonMatch = data.fullText.match(/\{[\s\S]*\}/);
              if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
            } catch {}

            const assistantMessage: Message = {
              role: "assistant",
              content: parsed?.message ?? data.fullText,
              activeLayer: parsed?.activeLayer ?? null,
              diagnosis: parsed?.diagnosis ?? null,
            };

            if (parsed?.activeLayer) setActiveLayer(parsed.activeLayer);
            if (parsed?.diagnosis) setDiagnosis(parsed.diagnosis);

            setMessages((prev) => [...prev, assistantMessage]);
            setStreamingText("");
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleReset = () => {
    setStarted(false);
    setMessages([OPENING]);
    setInput("");
    setActiveLayer(null);
    setDiagnosis(null);
    setStreamingText("");
  };

  if (!started) {
    return <WelcomeScreen onStart={() => setStarted(true)} />;
  }

  return (
    <div className="min-h-screen bg-[#f5f0eb] flex flex-col" style={{ fontFamily: "'Georgia', serif" }}>
      {/* Header */}
      <header className="px-8 py-5 flex items-center justify-between border-b border-[#e0d8cf]">
        <div>
          <h1 className="text-lg font-semibold text-[#1a1208] tracking-tight" style={{ fontFamily: "system-ui, sans-serif" }}>
            Waterline Diagnostic
          </h1>
          <p className="text-xs text-[#8a7a6a] mt-0.5 italic">
            Snorkel before you scuba
          </p>
        </div>
        <button
          onClick={handleReset}
          className="text-sm text-[#8a7a6a] hover:text-[#1a1208] transition-colors"
          style={{ fontFamily: "system-ui, sans-serif" }}
        >
          Start over
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 73px)" }}>
        {/* Left: Waterline diagram */}
        <aside className="hidden lg:flex w-96 flex-shrink-0 flex-col items-center justify-center p-8 border-r border-[#e0d8cf]">
          <WaterlineDiagram activeLayer={activeLayer} diagnosis={diagnosis} />
        </aside>

        {/* Center: Conversation */}
        <main className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 overflow-y-auto px-6 py-8 space-y-5">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[72%] rounded-2xl px-5 py-4 text-[15px] leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#1a1208] text-white rounded-br-sm"
                      : "bg-white text-[#1a1208] shadow-sm border border-[#e8e0d5] rounded-bl-sm"
                  }`}
                  style={{ fontFamily: msg.role === "assistant" ? "'Georgia', serif" : "system-ui, sans-serif" }}
                >
                  {msg.content}
                  {msg.diagnosis && (
                    <div className="mt-4">
                      <DiagnosisCard diagnosis={msg.diagnosis} inline />
                    </div>
                  )}
                </div>
              </div>
            ))}

            {(streamingText || loading) && (
              <div className="flex justify-start">
                <div className="max-w-[72%] rounded-2xl rounded-bl-sm px-5 py-4 text-[15px] leading-relaxed bg-white text-[#1a1208] shadow-sm border border-[#e8e0d5]" style={{ fontFamily: "'Georgia', serif" }}>
                  {streamingText ? (
                    <StreamingDisplay text={streamingText} />
                  ) : (
                    <TypingIndicator />
                  )}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Diagnosis banner (mobile/tablet) */}
          {diagnosis && (
            <div className="lg:hidden px-6 pb-4">
              <DiagnosisCard diagnosis={diagnosis} />
            </div>
          )}

          {/* Input */}
          {!diagnosis && (
            <div className="px-6 pb-6 pt-3 border-t border-[#e0d8cf] bg-[#f5f0eb]">
              <div className="flex gap-3 items-end bg-white rounded-2xl border border-[#e0d8cf] shadow-sm px-4 py-3">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Describe what you're seeing..."
                  rows={1}
                  className="flex-1 resize-none bg-transparent text-[#1a1208] text-[15px] placeholder-[#b0a090] focus:outline-none leading-relaxed"
                  style={{ maxHeight: "120px", fontFamily: "system-ui, sans-serif" }}
                  onInput={(e) => {
                    const el = e.currentTarget;
                    el.style.height = "auto";
                    el.style.height = `${el.scrollHeight}px`;
                  }}
                />
                <button
                  onClick={handleSubmit}
                  disabled={loading || !input.trim()}
                  className="flex-shrink-0 w-9 h-9 rounded-xl bg-[#1a1208] text-white flex items-center justify-center disabled:opacity-30 transition-opacity hover:bg-[#2d2010]"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 13V3M8 3L3 8M8 3L13 8" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <p className="text-xs text-[#b0a090] mt-2 text-center" style={{ fontFamily: "system-ui, sans-serif" }}>
                Enter to send · Shift+Enter for new line
              </p>
            </div>
          )}
        </main>

        {/* Right: Diagnosis card (desktop) */}
        {diagnosis && (
          <aside className="hidden lg:flex w-80 flex-shrink-0 flex-col p-8 border-l border-[#e0d8cf]">
            <DiagnosisCard diagnosis={diagnosis} />
            <button
              onClick={handleReset}
              className="mt-6 w-full py-3 rounded-xl border border-[#e0d8cf] text-sm text-[#8a7a6a] hover:bg-white hover:text-[#1a1208] transition-all"
              style={{ fontFamily: "system-ui, sans-serif" }}
            >
              Diagnose another problem
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}

function StreamingDisplay({ text }: { text: string }) {
  // Strip markdown code fences before trying to parse
  const stripped = text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();

  // Try to extract message from partial or complete JSON
  const messageMatch = stripped.match(/"message"\s*:\s*"((?:[^"\\]|\\.)*)"/);
  if (messageMatch) {
    const msg = messageMatch[1].replace(/\\n/g, "\n").replace(/\\"/g, '"');
    return <span>{msg}</span>;
  }

  // Still receiving preamble (```json or opening brace) — show nothing yet
  return null;
}

function TypingIndicator() {
  return (
    <div className="flex gap-1.5 items-center h-5">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-2 h-2 rounded-full bg-[#c0b0a0] animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}
