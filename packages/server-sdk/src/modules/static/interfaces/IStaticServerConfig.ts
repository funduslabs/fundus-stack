import type { z } from "zod";
import type { staticServerConfigSchema } from "../schemas/staticServerConfigSchema.ts";

/** The validated configuration of a static server. */
export type IStaticServerConfig = z.infer<typeof staticServerConfigSchema>;
