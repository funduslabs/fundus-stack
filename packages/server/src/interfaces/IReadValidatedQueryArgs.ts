import type { z } from "zod";

/**
 * What {@link readValidatedQuery} needs.
 */
export interface IReadValidatedQueryArgs<TSchema extends z.ZodType> {
  /** The zod schema of the query parameters; strings are coerced by the schema (`z.coerce`, `z.stringbool`). */
  readonly schema: TSchema;
  /**
   * What happens to a parameter the schema does not declare: `reject` (the
   * default, `400`) or `ignore` (OAuth and OpenID Connect, RFC 6749 §3.1).
   */
  readonly unknownParameters?: "reject" | "ignore";
}
