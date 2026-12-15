import { z } from "zod";

/**
 * The slug of a customer service: `x-` and a name of lower-case letters,
 * digits and hyphens, at most 63 characters (`Customer services.md`,
 * Rules (1)).
 */
export const customerServiceSlugSchema = z.string().regex(/^x-[a-z0-9][a-z0-9-]{0,60}$/u);
