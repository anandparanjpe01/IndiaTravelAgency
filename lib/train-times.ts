import { z } from "zod";
import raw from "@/data/train-times.json";

const TrainTimes = z.object({
  note: z.string(),
  legs: z.array(
    z.object({ from: z.string(), to: z.string(), minutes: z.number().int().positive() }),
  ),
});

const data = TrainTimes.parse(raw);

export const TRAIN_NOTE = data.note;

/** Approximate train minutes between two cities, from data/train-times.json. */
export function trainMinutes(a: string, b: string): number | undefined {
  return data.legs.find(
    (l) => (l.from === a && l.to === b) || (l.from === b && l.to === a),
  )?.minutes;
}

export function formatMinutes(m: number) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return h ? `${h} h${min ? ` ${min} min` : ""}` : `${min} min`;
}
