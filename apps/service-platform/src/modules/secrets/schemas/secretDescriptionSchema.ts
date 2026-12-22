import { z } from "zod";

/** What a secret is for. */
export const secretDescriptionSchema = z.string().max(500);
