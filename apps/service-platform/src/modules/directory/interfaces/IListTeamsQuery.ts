import type { z } from "zod";
import type { listTeamsQuerySchema } from "../schemas/listTeamsQuerySchema.ts";

/**
 * The validated query parameters of `listTeams`.
 */
export type IListTeamsQuery = z.infer<typeof listTeamsQuerySchema>;
