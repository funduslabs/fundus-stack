import { z } from "zod";

/**
 * Query parameters of `getTourChoice` (`GET /auth/me/tour-choice`).
 */
export const getTourChoiceQuerySchema = z.object({
  /** Sparse fieldset of the choice, e.g. `isAsked`. */
  "fields[tour-choices]": z.string().optional(),
});
