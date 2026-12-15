import { readFileSync } from "node:fs";
import { FundusError } from "@fundusstack/core";
import { parse } from "yaml";
import type { z } from "zod";
import type { LoadFundusConfigInput } from "./interfaces/LoadFundusConfigInput.ts";
import { resolveReferences } from "./resolveReferences.ts";

/**
 * Reads `fundus.config.yaml`, resolves secret references and validates one
 * section against the caller's schema. Fails fast with a `FundusError`
 * (`invalid_config`) that lists every problem, so a deployable never starts
 * with a broken configuration.
 */
export function loadFundusConfig<TSchema extends z.ZodType>(
  input: LoadFundusConfigInput<TSchema>,
): z.output<TSchema> {
  const environment = input.environment ?? process.env;
  const path = input.path ?? environment["FUNDUS_CONFIG"] ?? "fundus.config.yaml";
  const document = readDocument(path);
  const problems: string[] = [];
  const section = resolveReferences({
    value: document[input.section] ?? {},
    environment,
    problems,
    location: input.section,
  });
  const result = input.schema.safeParse(section);
  if (!result.success) {
    for (const issue of result.error.issues) {
      problems.push(`${[input.section, ...issue.path].join(".")}: ${issue.message}`);
    }
  }
  if (problems.length > 0 || !result.success) {
    throw new FundusError(
      "invalid_config",
      `Invalid configuration in ${path}:\n  - ${problems.join("\n  - ")}`,
      {
        details: { problems },
      },
    );
  }
  return result.data;
}

/** Reads and parses the YAML file into its top-level sections. */
function readDocument(path: string): Record<string, unknown> {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch (error) {
    throw new FundusError("invalid_config", `Configuration file ${path} cannot be read`, { cause: error });
  }
  const document: unknown = parse(text);
  if (document === null || document === undefined) return {};
  if (typeof document !== "object" || Array.isArray(document)) {
    throw new FundusError("invalid_config", `Configuration file ${path} must be a YAML mapping`);
  }
  return document as Record<string, unknown>;
}
