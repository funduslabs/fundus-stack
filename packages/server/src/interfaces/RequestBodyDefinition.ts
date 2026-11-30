import type { z } from "zod";

/**
 * The request body of an operation.
 */
export interface RequestBodyDefinition {
  /** The media type of the body, e.g. `application/vnd.api+json`. */
  readonly contentType: string;
  /** Whether a request must have a body. */
  readonly requirement: "required" | "optional";
  /** The zod schema of the body. */
  readonly schema: z.ZodType;
}
