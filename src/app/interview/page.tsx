"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const DONE_SIGNAL = "I think I have what I need. Let me find your people.";

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: "#c8a96e" }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ message, isNew }: { message: Message; isNew?: boolean }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={isNew ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}
    >
      {!isUser && (
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs mr-3 flex-shrink-0 mt-0.5"
          style={{ background: "rgba(200,169,110,0.15)", color: "#c8a96e", border: "1px solid rgba(200,169,110,0.3)" }}
        >
          Q
        </div>
      )}
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser ? "rounded-tr-sm" : "rounded-tl-sm"
        }`}
        style={
          isUser
            ? { background: "#c8a96e", color: "#0a0a0f" }
            : { background: "#1e1e2e", color: "#e8e4dc", border: "1px solid #2a2a3e" }
        }
      >
        {message.content}
      </div>
    </motion.div>
  );
}

export default function InterviewPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDone, setIsDone] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [name, setName] = useState("");
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const initialized = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  // Get Quinn's opening message on mount
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    fetchQuinnResponse([]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchQuinnResponse = async (msgs: Message[]) => {
    setStreaming(true);
    setStreamingText("");
    if (msgs.length === 0) setIsLoading(true);

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: msgs }),
      });

      if (!res.body) return;

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        full += chunk;
        setStreamingText(full);
        setIsLoading(false);
      }

      const newMsg: Message = { role: "assistant", content: full };
      setMessages((prev) => [...prev, newMsg]);
      setStreamingText("");
      setStreaming(false);

      if (full.includes(DONE_SIGNAL) || full.includes("find your people")) {
        setIsDone(true);
        setTimeout(() => setShowNamePrompt(true), 800);
      }

      setTimeout(() => inputRef.current?.focus(), 100);
    } catch {
      setStreaming(false);
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || streaming || isDone) return;

    const userMsg: Message = { role: "user", content: text };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    await fetchQuinnResponse(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleComplete = async () => {
    if (!name.trim()) return;
    setIsCompleting(true);

    try {
      const res = await fetch("/api/interview/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, name: name.trim() }),
      });
      const data = await res.json() as { volunteerId: string };
      router.push(`/matches/${data.volunteerId}`);
    } catch {
      setIsCompleting(false);
    }
  };

  const messageCount = messages.filter((m) => m.role === "user").length;
  const progress = Math.min(messageCount / 8, 1);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#0a0a0f" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: "1px solid #1e1e2e" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
            style={{ background: "rgba(200,169,110,0.15)", color: "#c8a96e", border: "1px solid rgba(200,169,110,0.3)" }}
          >
            Q
          </div>
          <div>
            <div className="text-sm font-sans font-medium" style={{ color: "#f0ede8" }}>Quinn</div>
            <div className="text-[11px] font-sans" style={{ color: "#4a4a6a" }}>Cause Compass Matchmaker</div>
          </div>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center gap-3">
          <div className="w-24 h-1 rounded-full overflow-hidden" style={{ background: "#1e1e2e" }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: "#c8a96e" }}
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <span className="text-[11px] font-sans" style={{ color: "#4a4a6a" }}>
            {isDone ? "Complete" : `${messageCount}/8`}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 max-w-2xl w-full mx-auto">
        {isLoading && messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start mb-4"
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs mr-3 mt-0.5"
              style={{ background: "rgba(200,169,110,0.15)", color: "#c8a96e", border: "1px solid rgba(200,169,110,0.3)" }}
            >
              Q
            </div>
            <div className="rounded-2xl rounded-tl-sm px-4 py-3" style={{ background: "#1e1e2e", border: "1px solid #2a2a3e" }}>
              <TypingDots />
            </div>
          </motion.div>
        ) : (
          <>
            {messages.map((m, i) => (
              <MessageBubble key={i} message={m} isNew={i === messages.length - 1 && m.role === "assistant"} />
            ))}

            {streaming && streamingText && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start mb-4"
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs mr-3 mt-0.5"
                  style={{ background: "rgba(200,169,110,0.15)", color: "#c8a96e", border: "1px solid rgba(200,169,110,0.3)" }}
                >
                  Q
                </div>
                <div
                  className="max-w-[78%] rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed"
                  style={{ background: "#1e1e2e", color: "#e8e4dc", border: "1px solid #2a2a3e" }}
                >
                  {streamingText}
                  <span className="inline-block w-0.5 h-3.5 ml-0.5 animate-pulse" style={{ background: "#c8a96e", verticalAlign: "text-bottom" }} />
                </div>
              </motion.div>
            )}

            {streaming && !streamingText && (
              <div className="flex justify-start mb-4">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs mr-3 mt-0.5"
                  style={{ background: "rgba(200,169,110,0.15)", color: "#c8a96e", border: "1px solid rgba(200,169,110,0.3)" }}
                >
                  Q
                </div>
                <div className="rounded-2xl rounded-tl-sm px-4 py-3" style={{ background: "#1e1e2e", border: "1px solid #2a2a3e" }}>
                  <TypingDots />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Name prompt overlay */}
      <AnimatePresence>
        {showNamePrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 flex items-center justify-center p-6 z-50"
            style={{ background: "rgba(10,10,15,0.85)", backdropFilter: "blur(8px)" }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm rounded-3xl p-8"
              style={{ background: "#14141e", border: "1px solid #2a2a3e" }}
            >
              <div className="text-2xl mb-2 text-center" style={{ color: "#c8a96e" }}>✦</div>
              <h2 className="text-xl text-center mb-2" style={{ color: "#f0ede8" }}>
                One last thing.
              </h2>
              <p className="text-sm font-sans text-center mb-6" style={{ color: "#6b6b8a" }}>
                What should your matches call you?
              </p>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleComplete()}
                placeholder="Your first name"
                className="w-full rounded-xl px-4 py-3 font-sans text-sm mb-4 outline-none"
                style={{
                  background: "#1e1e2e",
                  border: "1px solid #2a2a3e",
                  color: "#f0ede8",
                }}
                autoFocus
              />
              <button
                onClick={handleComplete}
                disabled={!name.trim() || isCompleting}
                className="w-full rounded-xl py-3 font-sans font-medium text-sm transition-all"
                style={{
                  background: name.trim() ? "#c8a96e" : "#2a2a3e",
                  color: name.trim() ? "#0a0a0f" : "#4a4a6a",
                  cursor: name.trim() ? "pointer" : "not-allowed",
                }}
              >
                {isCompleting ? "Finding your people…" : "See My Matches →"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      {!isDone && (
        <div className="px-4 pb-6 pt-2 max-w-2xl w-full mx-auto">
          <div
            className="flex items-center gap-3 rounded-2xl px-4 py-3"
            style={{ background: "#14141e", border: "1px solid #2a2a3e" }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={streaming ? "Quinn is thinking…" : "Type your response…"}
              disabled={streaming || isLoading}
              className="flex-1 bg-transparent font-sans text-sm outline-none"
              style={{ color: "#f0ede8" }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || streaming || isLoading}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all text-sm flex-shrink-0"
              style={{
                background: input.trim() && !streaming ? "#c8a96e" : "#2a2a3e",
                color: input.trim() && !streaming ? "#0a0a0f" : "#4a4a6a",
              }}
            >
              ↑
            </button>
          </div>
          <p className="text-center text-[11px] font-sans mt-2" style={{ color: "#2a2a3e" }}>
            Press Enter to send
          </p>
        </div>
      )}
    </div>
  );
}
