import type { z } from "zod";
import type { mailServiceStatusSchema } from "../schemas/mailServiceStatusSchema.ts";

/** What `GET /status` of a mail service answered: `ok` and the version of the contract it implements. */
export type IMailServiceStatus = z.infer<typeof mailServiceStatusSchema>;
