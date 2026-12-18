import type { z } from "zod";

/**
 * What {@link assertDeclaredParameters} needs.
 */
export interface ICheckDeclaredParametersArgs {
  /** The query parameters of the request by name. */
  readonly query: Readonly<Record<string, unknown>>;
  /** The zod schema of the operation's query parameters; none declares no parameter. */
  readonly schema: z.ZodType | undefined;
}
