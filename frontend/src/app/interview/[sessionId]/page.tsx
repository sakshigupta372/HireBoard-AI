"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { ai } from "@/lib/api";
import { cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";

export default function InterviewChatPage() {
  const params = useParams();
  const sessionId = Number(params.sessionId);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ai.getTranscript(sessionId).then((data) => {
      setMessages(data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [sessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { id: Date.now(), sender: "user", message: userMsg }]);
    setSending(true);

    try {
      const res = await ai.sendMessage(sessionId, userMsg);
      const transcript = await ai.getTranscript(sessionId);
      setMessages(transcript);
    } catch {}
    setSending(false);
  }

  function parseAiMessage(msg: string) {
    try {
      return JSON.parse(msg);
    } catch {
      return null;
    }
  }

  return (
    <AppShell>
      <div className="mb-4">
        <a href="/interview" className="text-sm text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors">&larr; Back to Sessions</a>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white mt-1">Interview Session #{sessionId}</h1>
      </div>

      <div className="card flex flex-col" style={{ height: "calc(100vh - 220px)", minHeight: "400px" }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 p-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="h-6 w-6 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
            </div>
          ) : messages.length === 0 ? (
            <p className="text-center text-gray-400 dark:text-gray-500 py-10">Waiting for the interview to begin...</p>
          ) : (
            messages.map((m: any) => {
              const parsed = m.sender === "ai" ? parseAiMessage(m.message) : null;

              return (
                <div key={m.id} className={cn("flex", m.sender === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[70%] rounded-2xl px-4 py-3 text-sm",
                    m.sender === "user"
                      ? "bg-brand-600 dark:bg-brand-500 text-white rounded-br-md shadow-md shadow-brand-500/20"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-md"
                  )}>
                    {m.sender === "user" ? (
                      <p>{m.message}</p>
                    ) : parsed ? (
                      <div className="space-y-2">
                        {parsed.feedback && (
                          <div className="space-y-1">
                            <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase">Feedback</p>
                            <div className="flex gap-3 text-xs">
                              <span>Clarity: <strong className="text-gray-900 dark:text-gray-100">{parsed.feedback.clarity}/10</strong></span>
                              <span>Structure: <strong className="text-gray-900 dark:text-gray-100">{parsed.feedback.structure}/10</strong></span>
                              <span>Impact: <strong className="text-gray-900 dark:text-gray-100">{parsed.feedback.impact}/10</strong></span>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300">{parsed.feedback.comments}</p>
                          </div>
                        )}
                        {parsed.question && (
                          <div>
                            <p className="font-semibold text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">
                              {parsed.question_type || "Question"}
                            </p>
                            <p className="font-medium dark:text-white">{parsed.question}</p>
                          </div>
                        )}
                        {parsed.next_question && (
                          <div>
                            <p className="font-semibold text-xs text-gray-500 uppercase mb-1">Next Question</p>
                            <p className="font-medium">{parsed.next_question}</p>
                          </div>
                        )}
                        {parsed.tip && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 italic">Tip: {parsed.tip}</p>
                        )}
                      </div>
                    ) : (
                      <p>{m.message}</p>
                    )}
                  </div>
                </div>
              );
            })
          )}
          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-md bg-gray-100 dark:bg-gray-800 px-4 py-3 text-sm text-gray-400 animate-pulse-soft">
                Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="border-t border-gray-200 dark:border-gray-800 p-4 flex gap-3">
          <input
            className="input flex-1"
            placeholder="Type your answer..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
          />
          <button type="submit" disabled={sending || !input.trim()} className="btn-primary">
            Send
          </button>
        </form>
      </div>
    </AppShell>
  );
}
