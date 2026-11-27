import type { z } from "zod";
import { FundusError } from "./errors.ts";

/**
 * Parses configuration (usually environment variables) against a zod schema
 * and fails fast with a readable list of every problem.
 */
export function loadConfig<TSchema extends z.ZodType>(
  schema: TSchema,
  source: Record<string, string | undefined> = globalThis.process?.env ?? {},
): z.output<TSchema> {
  const result = schema.safeParse(source);
  if (result.success) return result.data;

  const problems = result.error.issues.map(
    (issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`,
  );
  throw new FundusError("invalid_config", `Invalid configuration:\n  - ${problems.join("\n  - ")}`, {
    details: { problems },
  });
}
