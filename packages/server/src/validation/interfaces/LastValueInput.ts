import type { z } from "zod";

/**
 * What {@link lastValueOfRepeated} needs.
 */
export interface LastValueInput {
  /** The query as h3's `getQuery` returns it: a repeated parameter is an array. */
  readonly query: Readonly<Record<string, unknown>>;
  /** The zod schema of the query parameters. */
  readonly schema: z.ZodType;
}
