"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X, SendHorizontal } from "lucide-react";
import { useUi } from "@/context/UiContext";
import { faqs } from "@/data/portfolio-knowledge";
import { answerQuestion } from "@/lib/answer";

type Msg = { role: "user" | "assistant"; text: string; typing?: boolean };

const STARTERS = [
  "Why did you use Qini/AUUC instead of accuracy on the uplift model?",
  "How does the 3-channel NLP Signal Tuner work?",
  "Are you open to remote or relocation?",
].filter((q) => faqs.some((f) => f.question === q));

export default function AiAssistantDrawer() {
  const { assistantOpen, closeAssistant } = useUi();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  // stream a reply word-by-word after a short "typing" pause
  const ask = useCallback((q: string) => {
    const question = q.trim();
    if (!question) return;
    clearTimers();
    const reply = answerQuestion(question);
    const words = reply.split(/(\s+)/); // keep whitespace so newlines survive
    setBusy(true);
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: question }, { role: "assistant", text: "", typing: true }]);

    let i = 0;
    const step = () => {
      i = Math.min(words.length, i + 2 + Math.floor(Math.random() * 3));
      const text = words.slice(0, i).join("");
      setMsgs((m) => {
        const copy = m.slice();
        copy[copy.length - 1] = { role: "assistant", text, typing: i < words.length };
        return copy;
      });
      if (i < words.length) timers.current.push(window.setTimeout(step, 28 + Math.random() * 30));
      else setBusy(false);
    };
    timers.current.push(window.setTimeout(step, 650));
  }, []);

  useEffect(() => {
    if (!assistantOpen) {
      clearTimers();
      setBusy(false);
      return;
    }
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAssistant();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [assistantOpen, closeAssistant]);

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [msgs]);

  return (
    <AnimatePresence>
      {assistantOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAssistant}
            className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-[2px]"
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-label="Ask AI Assistant"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.28, ease: "easeOut" }}
            className="fixed bottom-0 right-0 top-0 z-[210] flex w-full max-w-[440px] flex-col border-l border-cerulean/40 bg-[#06080B] shadow-[-20px_0_60px_rgba(0,0,0,0.6)]"
          >
            <header className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <div className="flex items-center gap-2 text-[14px] font-semibold">
                  <Sparkles size={15} className="text-cerulean" /> Ask about Hritvik
                </div>
                <p className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-white/40">
                  ANSWERS FROM A CURATED KNOWLEDGE FILE · NOT A LIVE LLM
                </p>
              </div>
              <button type="button" onClick={closeAssistant} aria-label="Close assistant" className="text-white/50 hover:text-white">
                <X size={18} />
              </button>
            </header>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {msgs.length === 0 && (
                <div>
                  <p className="text-[13.5px] leading-relaxed text-[#8E96A4]">
                    Ask about projects, metrics, stack, experience or availability. Or start with one of these:
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    {STARTERS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => ask(q)}
                        className="rounded-lg border border-line bg-surface px-3.5 py-2.5 text-left text-[13px] text-ink/90 transition-colors hover:border-cerulean/50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {msgs.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="ml-8 rounded-lg bg-ink px-3.5 py-2.5 text-[13.5px] text-obsidian">
                    {m.text}
                  </div>
                ) : (
                  <div key={i} className="mr-4 rounded-lg border border-line bg-surface px-3.5 py-3 text-[13.5px] leading-relaxed text-ink/90">
                    {m.text ? (
                      <span className="whitespace-pre-wrap">{m.text}</span>
                    ) : (
                      <span className="inline-flex gap-1 py-1" aria-label="Assistant is typing">
                        {[0, 1, 2].map((d) => (
                          <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-cerulean" style={{ animationDelay: `${d * 150}ms` }} />
                        ))}
                      </span>
                    )}
                    {m.typing && m.text && <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-cerulean" />}
                  </div>
                ),
              )}
            </div>

            {msgs.length > 0 && (
              <div className="flex gap-2 overflow-x-auto border-t border-line px-5 py-2.5">
                {STARTERS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={busy}
                    onClick={() => ask(q)}
                    className="shrink-0 rounded-full border border-line px-3 py-1 font-mono text-[10.5px] text-white/55 hover:text-white disabled:opacity-40"
                  >
                    {q.length > 34 ? q.slice(0, 33) + "…" : q}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!busy) ask(input);
              }}
              className="flex items-center gap-2 border-t border-line px-4 py-3"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question…"
                aria-label="Your question"
                className="min-w-0 flex-1 rounded-md border border-line bg-surface px-3 py-2 text-[13.5px] text-ink placeholder:text-white/30 focus:border-cerulean/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Send"
                className="rounded-md bg-ink p-2 text-obsidian disabled:opacity-40"
              >
                <SendHorizontal size={16} />
              </button>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
