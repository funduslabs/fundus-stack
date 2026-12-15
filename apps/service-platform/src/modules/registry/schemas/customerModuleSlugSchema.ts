import { z } from "zod";

/**
 * The slug of a customer module: `x-` and a name of lower-case letters,
 * digits and hyphens, at most 63 characters (`Module federation.md`,
 * Registration (1)).
 */
export const customerModuleSlugSchema = z.string().regex(/^x-[a-z0-9][a-z0-9-]{0,60}$/u);
