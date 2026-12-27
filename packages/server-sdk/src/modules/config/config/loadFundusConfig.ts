import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { z } from "zod";
import type { ILoadFundusConfigArgs } from "../interfaces/ILoadFundusConfigArgs.ts";
import { parseYaml } from "../services/parseYaml.ts";
import { readTextFile } from "../services/readTextFile.ts";
import { resolveReferences } from "../services/resolveReferences.ts";

/**
 * Reads `fundus.config.yaml`, resolves secret references and validates one
 * section against the caller's schema, so a deployable never starts with a
 * broken configuration.
 *
 * @param input - The schema and section, and optionally the path and environment.
 * @returns The parsed section, or an `invalid_config` error whose `detail`
 *   lists every problem.
 */
export function loadFundusConfig<TSchema extends z.ZodType>(
  input: ILoadFundusConfigArgs<TSchema>,
): IResult<z.infer<TSchema>, IError<"invalid_config">> {
  const environment = input.environment ?? process.env;
  const path = input.path ?? environment["FUNDUS_CONFIG"] ?? "fundus.config.yaml";
  const document = readDocument(path, input);
  if (!document.isOk) return document;
  const problems: string[] = [];
  const section = resolveReferences({
    value: document.value[input.section] ?? {},
    environment,
    addProblem: (problem) => problems.push(problem),
    location: input.section,
  });
  const result = input.schema.safeParse(section);
  if (!result.success) {
    for (const issue of result.error.issues) {
      problems.push(`${[input.section, ...issue.path].join(".")}: ${issue.message}`);
    }
  }
  if (problems.length > 0 || !result.success) {
    return err({
      code: "invalid_config",
      detail: `Invalid configuration in ${path}:\n  - ${problems.join("\n  - ")}`,
    });
  }
  return ok(result.data);
}

/** The problem of a file that has the section only under its former name, `undefined` for any other file. */
function renamedSectionProblemOf(
  { section, formerSection }: ILoadFundusConfigArgs<z.ZodType>,
  document: Readonly<Record<string, unknown>>,
): string | undefined {
  if (formerSection === undefined || section in document || !(formerSection in document)) return undefined;
  return `${formerSection}: the section is now called ${section}.`;
}

/** Reads and parses the YAML file into its top-level sections; refuses the former name of the section. */
function readDocument(
  path: string,
  sections: ILoadFundusConfigArgs<z.ZodType>,
): IResult<Record<string, unknown>, IError<"invalid_config">> {
  const text = readTextFile(path);
  if (!text.isOk) {
    return err({
      code: "invalid_config",
      detail: `Configuration file ${path} cannot be read`,
      cause: text.error,
    });
  }
  const document = parseYaml(text.value);
  if (!document.isOk) {
    return err({
      code: "invalid_config",
      detail: `Configuration file ${path} is no valid YAML`,
      cause: document.error,
    });
  }
  if (document.value === null || document.value === undefined) return ok({});
  if (!isMapping(document.value)) {
    return err({ code: "invalid_config", detail: `Configuration file ${path} must be a YAML mapping` });
  }
  const renamed = renamedSectionProblemOf(sections, document.value);
  if (renamed !== undefined) {
    return err({ code: "invalid_config", detail: `Invalid configuration in ${path}:\n  - ${renamed}` });
  }
  return ok(document.value);
}

/** Whether a parsed YAML value is a mapping. */
function isMapping(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
