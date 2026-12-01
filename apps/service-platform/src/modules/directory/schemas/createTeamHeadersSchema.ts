import { z } from "zod";

/**
 * Header parameters of `createTeam` (POST /organization/teams).
 */
export const createTeamHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
