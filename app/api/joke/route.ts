import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";

/**
 * POST /api/joke
 *
 * Asks Gemini for one Bhagavad Gita verse with its reference: a fun way to check the
 * connection from the landing page. POST, so it only runs when someone
 * clicks the button (never on prefetch or at build time).
 */
export async function POST() {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  try {
    const { text } = await generateText({
      model: google(GEMINI_MODEL),
      system:
        "You share wisdom from the Bhagavad Gita. Reply with one well-known verse in a faithful English translation, followed by its reference in the form (Chapter X, Verse Y). Only quote verses you are sure of; never invent one. Pick a different verse each time. No preamble or commentary.",
      prompt: "Tell me a quote from the Bhagavad Gita.",
      maxOutputTokens: 120,
    });
    return Response.json({ joke: text.trim(), model: GEMINI_MODEL });
  } catch (error) {
    return Response.json(
      { error: describeGeminiError(error) },
      { status: 502 },
    );
  }
}
