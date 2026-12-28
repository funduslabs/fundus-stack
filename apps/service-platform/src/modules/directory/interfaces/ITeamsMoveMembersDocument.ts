import type { z } from "zod";
import type { teamsMoveMembersDocumentSchema } from "../schemas/teamsMoveMembersDocumentSchema.ts";

/**
 * The OpenAPI component `TeamsMoveMembersDocument`, as its zod schema outputs it.
 */
export type ITeamsMoveMembersDocument = z.infer<typeof teamsMoveMembersDocumentSchema>;
