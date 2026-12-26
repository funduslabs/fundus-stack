import type { z } from "zod";
import type { mailSchema } from "../schemas/mailSchema.ts";

/** One finished mail of the platform: its ID, kind, sender, recipient, subject, HTML, plain text, language and expiry. */
export type IMail = z.infer<typeof mailSchema>;
