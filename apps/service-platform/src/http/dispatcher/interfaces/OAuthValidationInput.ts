import type { z } from "zod";

/**
 * A form or JSON body of an OAuth endpoint that does not match the API
 * document.
 */
export interface OAuthValidationInput {
  /** The operation. */
  readonly operationId: string | undefined;
  /** The parsed body. */
  readonly body: unknown;
  /** The issues zod reported. */
  readonly issues: readonly z.core.$ZodIssue[];
}
