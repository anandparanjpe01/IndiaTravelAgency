import { google } from "@ai-sdk/google";
import { convertToModelMessages, streamText, validateUIMessages } from "ai";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";
import { rateLimit } from "@/lib/rate-limit";
import { ChatRequest } from "@/lib/plan-schema";
import { chatSystemPrompt } from "@/lib/prompts";

export const maxDuration = 60;

/**
 * POST /api/chat
 *
 * Streams answers to follow-up questions about the family's itinerary.
 * The browser (useChat) sends the plan and the chat so far; Gemini answers
 * word by word with the plan as context.
 * Server-only: the key never reaches the browser.
 */
export async function POST(request: Request) {
  const limited = rateLimit(request, "chat", 20);
  if (limited) return limited;
  const parsed = ChatRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "That question didn't come through right. Try again." }, { status: 400 });
  }
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }
  const { plan } = parsed.data;

  let messages;
  try {
    // Keep text only, then let the SDK check the message structure.
    const textOnly = parsed.data.messages.map((m) => ({
      ...m,
      parts: m.parts
        .filter((p) => p.type === "text" && typeof p.text === "string")
        .map((p) => ({ type: "text" as const, text: p.text as string })),
    }));
    messages = await convertToModelMessages(await validateUIMessages({ messages: textOnly }));
  } catch {
    return Response.json({ error: "That question didn't come through right. Try again." }, { status: 400 });
  }

  const result = streamText({
    model: google(GEMINI_MODEL),
    maxOutputTokens: 800,
    system: chatSystemPrompt(plan),
    messages,
  });

  return result.toUIMessageStreamResponse({ onError: describeGeminiError });
}
