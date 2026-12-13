import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";
import { ChatNotes, ChatRequest } from "@/lib/plan-schema";
import { chatNotesPrompt } from "@/lib/prompts";
import { rateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

/**
 * POST /api/chat-notes
 *
 * Turns the follow-up chat into a few short notes for the printed plan.
 * Same body as /api/chat. Returns { notes: string[] }.
 * Server-only: the key never reaches the browser.
 */
export async function POST(request: Request) {
  const limited = rateLimit(request, "chat-notes", 6);
  if (limited) return limited;
  const parsed = ChatRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "That chat didn't come through right. Try again." }, { status: 400 });
  }
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }
  const { plan, messages } = parsed.data;
  const transcript = messages
    .map((m) => {
      const text = m.parts
        .filter((p) => p.type === "text" && typeof p.text === "string")
        .map((p) => p.text)
        .join("");
      return text ? `${m.role === "user" ? "Family" : "Assistant"}: ${text}` : "";
    })
    .filter(Boolean)
    .join("\n\n");
  if (!transcript) {
    return Response.json({ error: "Ask a question in the chat first." }, { status: 400 });
  }

  try {
    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      maxOutputTokens: 1000,
      system: chatNotesPrompt(plan),
      prompt: `CHAT:\n${transcript}`,
      output: Output.object({ schema: ChatNotes }),
    });
    return Response.json({ notes: output.notes.map((n) => n.trim()).filter(Boolean) });
  } catch (error) {
    return Response.json({ error: describeGeminiError(error) }, { status: 502 });
  }
}
