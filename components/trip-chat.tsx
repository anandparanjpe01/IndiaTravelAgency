"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useRef, useState } from "react";
import type { TripPlan } from "@/lib/plan-schema";

const SUGGESTIONS = [
  "Which day is the busiest, and how could we lighten it?",
  "What should we book in advance?",
  "What local dishes should our 11-year-old try?",
  "What's a good rainy-day swap for each city?",
];

/** Strips extra fields the chat API doesn't need, to keep the request small. */
function compactPlan(plan: TripPlan) {
  return {
    startDate: plan.startDate,
    cities: plan.cities.map((c) => ({
      city: c.city,
      hotel: c.hotel ? { name: c.hotel.name } : undefined,
      days: c.days.map((d) => ({
        dayNumber: d.dayNumber,
        date: d.date,
        title: d.title,
        train: d.train,
        notes: d.notes,
        stops: d.stops.map((s) => ({
          name: s.name,
          category: s.category,
          timeOfDay: s.timeOfDay,
          neighborhood: s.neighborhood,
          why: s.why,
          walkMinutesFromPrevious: s.walkMinutesFromPrevious,
          nearHotel: s.nearHotel,
          address: s.address,
          typicalHours: s.typicalHours,
        })),
      })),
    })),
  };
}

/** The text of a chat message (useChat stores it as a list of parts). */
function textOf(m: UIMessage) {
  return m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
}

/** Our API answers errors as {"error": "..."}; show that message, not raw JSON. */
function friendlyError(error: Error) {
  try {
    const data = JSON.parse(error.message);
    if (typeof data?.error === "string") return data.error;
  } catch {
    // Not JSON: fall through.
  }
  return error.message || "Couldn't reach the server.";
}

export function TripChat({ plan, onNotes }: { plan: TripPlan; onNotes?: (notes: string[]) => void }) {
  const [transport] = useState(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        // The plan rides along in `body`; send only the last 20 messages.
        prepareSendMessagesRequest: ({ messages, body }) => ({
          body: { ...body, messages: messages.slice(-20) },
        }),
      }),
  );
  const { messages, sendMessage, status, stop, error, regenerate } = useChat({ transport });
  const [input, setInput] = useState("");
  // Phones and tablets: the chat opens as a bottom sheet. Wide screens: always-on side panel.
  const [sheetOpen, setSheetOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";
  const [notesState, setNotesState] = useState<"idle" | "working" | "done">("idle");
  const [notesError, setNotesError] = useState("");
  const hasAnswer = messages.some((m) => m.role === "assistant" && textOf(m));

  async function addNotes() {
    setNotesState("working");
    setNotesError("");
    try {
      const res = await fetch("/api/chat-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: compactPlan(plan), messages: messages.slice(-20) }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.notes)) throw new Error(data.error ?? "Couldn't make notes from the chat.");
      onNotes?.(data.notes);
      setNotesState("done");
    } catch (e) {
      setNotesError(e instanceof Error ? e.message : "Couldn't reach the server.");
      setNotesState("idle");
    }
  }

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    if (!sheetOpen) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setInput("");
    sendMessage({ text: q }, { body: { plan: compactPlan(plan) } });
  }

  return (
    <>
    {!sheetOpen && (
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        aria-label="Ask about your itinerary"
        className="fixed right-4 bottom-28 z-30 rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-black/40 hover:bg-amber-200 print:hidden lg:hidden"
      >
        💬 Ask
      </button>
    )}
    {sheetOpen && (
      <div aria-hidden="true" onClick={() => setSheetOpen(false)} className="fixed inset-0 z-30 bg-black/50 lg:hidden" />
    )}
    <section
      id="trip-chat"
      aria-label="Chat about your itinerary"
      className={`${
        sheetOpen ? "fixed inset-x-0 bottom-0 z-40 flex h-[85dvh] flex-col rounded-t-2xl bg-slate-950" : "hidden"
      } border border-white/15 p-5 print:hidden lg:fixed lg:top-4 lg:right-4 lg:bottom-4 lg:z-20 lg:flex lg:h-auto lg:w-80 lg:flex-col lg:rounded-xl lg:bg-slate-950/90 lg:backdrop-blur-sm xl:w-96`}
    >
      <div className="flex items-start gap-2">
        <h3 className="text-lg font-semibold text-amber-200">💬 Ask about your itinerary</h3>
        <button
          type="button"
          onClick={() => setSheetOpen(false)}
          aria-label="Close chat"
          className="ml-auto rounded-full border border-white/25 px-3 py-1 text-sm text-white/80 hover:bg-white/10 lg:hidden"
        >
          ✕
        </button>
      </div>
      <p className="mt-1 text-sm text-white/60">
        Ask anything about your plan: timing, food, getting around, what to swap.
      </p>

      <div ref={listRef} aria-live="polite" aria-busy={busy}
        aria-label="Chat messages"
        tabIndex={0}
        className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="rounded-full border border-white/25 px-3 py-1.5 text-left text-sm text-white/85 hover:bg-white/10"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m) => {
          const text = textOf(m);
          if (!text) return null;
          return (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <p
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
                  m.role === "user" ? "bg-amber-300 text-slate-950" : "bg-white/10 text-white/90"
                }`}
              >
                {text}
              </p>
            </div>
          );
        })}
        {status === "submitted" && <p className="text-sm text-white/60">Thinking…</p>}
      </div>

      {error && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-rose-200">
          <span>{friendlyError(error)}</span>
          <button
            type="button"
            onClick={() => regenerate({ body: { plan: compactPlan(plan) } })}
            className="rounded-full border border-rose-200/50 px-3 py-1 text-rose-100 hover:bg-rose-200/10"
          >
            Try again
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          ref={inputRef}
          aria-label="Your question"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          placeholder="e.g. Is Day 3 too much walking for us?"
          className="flex-1 rounded-full border border-white/25 bg-slate-950/60 px-4 py-2 text-sm text-white placeholder:text-white/40"
        />
        {busy ? (
          <button
            type="button"
            onClick={() => stop()}
            className="rounded-full border border-white/40 px-5 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-200 disabled:opacity-50"
          >
            Ask
          </button>
        )}
      </form>
      {onNotes && hasAnswer && !busy && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            onClick={addNotes}
            disabled={notesState === "working"}
            className="rounded-full border border-amber-300/60 px-4 py-1.5 text-amber-200 hover:bg-amber-300/10 disabled:opacity-60"
          >
            {notesState === "working" ? "Writing notes…" : notesState === "done" ? "📝 Update chat notes" : "📝 Add chat notes to PDF"}
          </button>
          <span role="status" aria-live="polite" className={`text-xs ${notesState === "done" ? "text-white/60" : "text-rose-200"}`}>
            {notesState === "done" ? "Added to your plan and PDF." : notesError}
          </span>
        </div>
      )}
      <p className="mt-2 text-xs text-white/40">Answers come from Gemini and may be wrong. Check opening times and tickets on official sites.</p>
    </section>
    </>
  );
}
