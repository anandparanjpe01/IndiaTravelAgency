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
 * Asks Gemini for a random Bhagavad Gita verse with its reference: a fun way to check the
 * connection from the landing page. POST, so it only runs when someone
 * clicks the button (never on prefetch or at build time).
 */
// Number of verses in each of the Gita's 18 chapters.
const VERSES_PER_CHAPTER = [
  47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78,
];

/** Picks a random chapter and verse, so each click gets a different quote. */
function randomVerse() {
  const chapter = Math.floor(Math.random() * VERSES_PER_CHAPTER.length) + 1;
  const verse =
    Math.floor(Math.random() * VERSES_PER_CHAPTER[chapter - 1]) + 1;
  return { chapter, verse };
}

export async function POST() {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  const { chapter, verse } = randomVerse();

  try {
    const { text } = await generateText({
      model: google(GEMINI_MODEL),
      system:
        "You share wisdom from the Bhagavad Gita. Reply with the requested verse in a faithful English translation, followed by its reference in the form (Chapter X, Verse Y). Quote that exact verse; never invent one. No preamble or commentary.",
      prompt: `Quote Bhagavad Gita Chapter ${chapter}, Verse ${verse}.`,
      maxOutputTokens: 200,
    });
    return Response.json({ joke: text.trim(), model: GEMINI_MODEL });
  } catch (error) {
    return Response.json(
      { error: describeGeminiError(error) },
      { status: 502 },
    );
  }
}
