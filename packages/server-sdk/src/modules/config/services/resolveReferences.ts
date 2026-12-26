import type { IResolveReferencesArgs } from "../interfaces/IResolveReferencesArgs.ts";
import { readTextFile } from "./readTextFile.ts";

const REFERENCE_PATTERN = /^\$\{(env|file):([^}]+)\}$/;

/**
 * Replaces every string that is exactly a secret reference, `${env:NAME}` or
 * `${file:/path/to/secret}`, with the referenced value. A file's trailing
 * newline is dropped. References that cannot be resolved are reported to
 * `addProblem` and left as `undefined`.
 *
 * @param input - The value to walk, its location for messages, the environment to read and the callback that collects problems.
 * @returns A copy of the value with every reference replaced.
 */
export function resolveReferences(input: IResolveReferencesArgs): unknown {
  const { value, location } = input;
  if (Array.isArray(value)) {
    return value.map((item, index) =>
      resolveReferences({ ...input, value: item, location: `${location}.${index}` }),
    );
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        resolveReferences({ ...input, value: item, location: location ? `${location}.${key}` : key }),
      ]),
    );
  }
  if (typeof value !== "string") return value;
  const match = REFERENCE_PATTERN.exec(value);
  if (!match) return value;
  const [, kind, name = ""] = match;
  return kind === "env" ? readEnvironment(input, name) : readSecretFile(input, name);
}

/** Reads one `${env:NAME}` reference. */
function readEnvironment(input: IResolveReferencesArgs, name: string): string | undefined {
  const value = input.environment[name];
  if (value === undefined) input.addProblem(`${input.location}: environment variable ${name} is not set`);
  return value;
}

/** Reads one `${file:path}` reference. */
function readSecretFile(input: IResolveReferencesArgs, path: string): string | undefined {
  const text = readTextFile(path);
  if (text.isOk) return text.value.replace(/\r?\n$/, "");
  input.addProblem(`${input.location}: file ${path} cannot be read`);
  return undefined;
}
