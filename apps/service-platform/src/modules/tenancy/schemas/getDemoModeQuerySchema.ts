import { z } from "zod";

/**
 * Query parameters of `getDemoMode` (`GET /organization/demo-mode`).
 */
export const getDemoModeQuerySchema = z.object({
  /** Sparse fieldset of the demo mode, e.g. `isActive`. */
  "fields[demo-modes]": z.string().optional(),
});
