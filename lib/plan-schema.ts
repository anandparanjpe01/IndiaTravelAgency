import { z } from "zod";

/** What the browser sends to POST /api/plan. Picks are ids from lib/germany-picks.ts. */
export const PlanRequest = z.object({
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  prefs: z.object({
    kid: z.boolean(),
    easyWalking: z.boolean(),
    rainy: z.boolean(),
  }),
  stops: z
    .array(z.object({ city: z.string(), days: z.number().int().min(1).max(14) }))
    .min(1)
    .max(10),
  picked: z.array(z.string()).max(300),
});
export type PlanRequest = z.infer<typeof PlanRequest>;

export const TIMES = ["Morning", "Lunch", "Afternoon", "Evening"] as const;

/** The structured plan Gemini must return. */
export const ModelPlan = z.object({
  days: z.array(
    z.object({
      dayNumber: z.number().int(),
      title: z.string().describe("Short theme for the day, e.g. 'Old town and a beer hall'"),
      stops: z.array(
        z.object({
          id: z.string().describe("The pick id exactly as given"),
          timeOfDay: z.enum(TIMES),
          neighborhood: z.string(),
          why: z.string().describe("One sentence on why it fits here for this family"),
          walkMinutesFromPrevious: z
            .number()
            .int()
            .nullable()
            .describe("Approximate walking minutes from the previous stop, null for the first stop"),
          nearHotel: z.boolean().describe("True if within about a 15-minute walk of the hotel"),
          address: z.string(),
          typicalHours: z.string().describe("Usual opening hours, e.g. 'Tue–Sun 10:00–18:00'"),
        }),
      ),
    }),
  ),
  tips: z.array(z.string()).max(6),
});

export type PlannedStop = z.infer<typeof ModelPlan>["days"][number]["stops"][number] & {
  name: string;
  category: string;
  url?: string;
};

/** The full plan the API returns to the browser. */
export type TripPlan = {
  generatedBy: "gemini" | "simple";
  startDate?: string;
  cities: {
    city: string;
    hotel?: { name: string; blurb: string };
    days: {
      dayNumber: number;
      date?: string;
      title: string;
      train?: { from: string; minutes?: number };
      notes: string[];
      stops: PlannedStop[];
    }[];
  }[];
  balanceWarnings: string[];
  tips: string[];
};

/** A trip plan sent back from the browser (for the follow-up chat). Size-capped. */
const short = z.string().max(500);
export const TripPlanInput = z.object({
  startDate: z.string().max(20).optional(),
  cities: z
    .array(
      z.object({
        city: z.string().max(60),
        hotel: z.object({ name: short }).partial().optional(),
        days: z
          .array(
            z.object({
              dayNumber: z.number().int(),
              date: z.string().max(20).optional(),
              title: short,
              train: z.object({ from: z.string().max(60), minutes: z.number().optional() }).optional(),
              notes: z.array(short).max(10),
              stops: z
                .array(
                  z.object({
                    name: short,
                    category: z.string().max(30),
                    timeOfDay: z.string().max(20),
                    neighborhood: short,
                    why: short,
                    walkMinutesFromPrevious: z.number().nullable(),
                    nearHotel: z.boolean(),
                    address: short,
                    typicalHours: short,
                  }),
                )
                .max(15),
            }),
          )
          .max(30),
      }),
    )
    .max(10),
});

/**
 * Body of POST /api/chat, as sent by useChat: the plan plus the chat so far
 * as UI messages. Only text parts matter; other parts (like step markers)
 * are allowed through and ignored.
 */
export const ChatRequest = z.object({
  plan: TripPlanInput,
  messages: z
    .array(
      z.object({
        id: z.string().max(100),
        role: z.enum(["user", "assistant"]),
        parts: z
          .array(z.looseObject({ type: z.string().max(40), text: z.string().max(4000).optional() }))
          .max(20),
      }),
    )
    .min(1)
    .max(20),
});

/** What Gemini returns when it summarizes the chat for the PDF. */
export const ChatNotes = z.object({
  notes: z.array(z.string().max(200)).min(1).max(8),
});
