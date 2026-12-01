import { z } from "zod";

/**
 * Header parameters of `listRelationships` (GET /authz/relationships).
 */
export const listRelationshipsHeadersSchema = z.object({
  /**
   * Default: minimize latency. `at-least-as-fresh=<ZedToken>` with the ZedToken stored with a resource, or `full`.
   */
  "fundus-consistency": z.string().regex(new RegExp("^(full|at-least-as-fresh=.+)$", "u")).optional(),
});
