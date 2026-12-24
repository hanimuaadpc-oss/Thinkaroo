"use client";

import { useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export function ThinkuChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! I'm Thinku. Ask me for stationery gift ideas, budget picks, or shipping & return info!",
    },
  ]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/thinku", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply ?? "Please visit /contact for help.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "I'm having trouble connecting. Please visit /contact.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Thinku AI Assistant"
          className="flex items-center gap-2 rounded-full bg-roo-orange px-5 py-3 font-heading text-sm font-medium text-white shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle className="h-5 w-5" />
          Ask Thinku
        </button>
      ) : (
        <div className="flex h-[420px] w-[340px] flex-col overflow-hidden rounded-3xl border border-sky/40 bg-white shadow-xl">
          <div className="flex items-center justify-between bg-ink px-4 py-3 text-white">
            <span className="font-heading text-base font-medium">
              Thinku AI Assistant
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 ${
                  m.role === "user"
                    ? "ml-auto bg-roo-orange text-white"
                    : "bg-sunshine/45 text-ink"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="max-w-[60%] rounded-2xl bg-sunshine/30 px-3.5 py-2 text-xs text-ink/70">
                Thinku is thinking...
              </div>
            )}
          </div>

          <form
            onSubmit={sendMessage}
            className="flex items-center gap-2 border-t border-sky/30 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about gifts, pens, shipping..."
              className="flex-1 rounded-full border border-sky/40 px-3.5 py-2 text-xs text-ink outline-none focus:border-idea-blue"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send message"
              className="rounded-full bg-idea-blue p-2 text-white hover:opacity-90 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
