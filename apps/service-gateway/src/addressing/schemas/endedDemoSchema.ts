import { z } from "zod";

/** What the page at the address of an ended demo shows, in the answer of the platform's lookup `address`. */
export const endedDemoSchema: z.ZodObject<{
  locale: z.ZodEnum<{ en: "en"; de: "de" }>;
  keptUntil: z.ZodOptional<z.ZodISODate>;
  contactUrl: z.ZodOptional<z.ZodURL>;
}> = z.object({
  /** The language of the page. */
  locale: z.enum(["en", "de"]),
  /** The day until which the data is kept, `2026-01-31`. */
  keptUntil: z.iso.date().optional(),
  /** Where people ask: a web page or a `mailto:` address. */
  contactUrl: z.url({ protocol: /^(?:https?|mailto)$/u }).optional(),
});
