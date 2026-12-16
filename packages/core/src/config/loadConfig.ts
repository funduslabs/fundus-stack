import type { z } from "zod";
import type { IError } from "../interfaces/IError.ts";
import type { IResult } from "../interfaces/IResult.ts";
import { err } from "../services/err.ts";
import { ok } from "../services/ok.ts";

/**
 * Parses configuration (usually environment variables) against a zod schema.
 *
 * @param schema - The zod schema of the configuration.
 * @param source - The values to parse; the environment by default.
 * @returns The parsed configuration, or an `invalid_config` error whose
 *   `detail` lists every problem.
 */
export function loadConfig<TSchema extends z.ZodType>(
  schema: TSchema,
  source: Record<string, string | undefined> = globalThis.process?.env ?? {},
): IResult<z.output<TSchema>, IError<"invalid_config">> {
  const result = schema.safeParse(source);
  if (result.success) return ok(result.data);

  const problems = result.error.issues.map(
    (issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`,
  );
  return err({ code: "invalid_config", detail: `Invalid configuration:\n  - ${problems.join("\n  - ")}` });
}
