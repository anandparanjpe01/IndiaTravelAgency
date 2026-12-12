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
