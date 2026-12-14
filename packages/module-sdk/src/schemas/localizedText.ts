import { z } from "zod";

/**
 * A text in every language of the platform, `{ en: "Approvals", de: "Freigaben" }`,
 * for the `meta` schemas of extension points:
 * `meta: z.object({ label: localizedText })`.
 */
export const localizedText: z.ZodObject<{
  en: z.ZodString;
  de: z.ZodString;
}> = z.object({ en: z.string().min(1), de: z.string().min(1) });
