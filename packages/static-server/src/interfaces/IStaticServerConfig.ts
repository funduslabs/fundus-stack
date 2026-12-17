import type { z } from "zod";
import type { staticServerConfigSchema } from "../staticServerConfigSchema.ts";

/** The validated configuration of a static server. */
export type IStaticServerConfig = z.output<typeof staticServerConfigSchema>;
