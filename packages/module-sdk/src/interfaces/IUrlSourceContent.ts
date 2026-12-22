import type { z } from "zod";
import type { urlSourceContentSchema } from "../schemas/urlSourceContentSchema.ts";

/**
 * What a URL source loads: its `addresses` and, optionally, the `baseUrls`
 * below which every URL belongs to it.
 */
export type IUrlSourceContent = z.infer<typeof urlSourceContentSchema>;
