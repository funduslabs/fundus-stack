import { attemptSync } from "@fundusstack/platform-sdk/core";
import type { IFakeSecretResolution } from "../interfaces/IFakeSecretResolution.ts";
import type { IFakeStoredSecret } from "../interfaces/IFakeStoredSecret.ts";
import type { ISecretSourceAnswer } from "../interfaces/ISecretSourceAnswer.ts";
import { fieldOf } from "./fieldOf.ts";
import { isSourceName } from "./isSourceName.ts";
import { isSourcePath } from "./isSourcePath.ts";
import { sourceErrorOf } from "./sourceErrorOf.ts";

const MAX_ENTRIES = 100;

/**
 * The answer to `POST /secret-resolutions` of the fake secret source: one
 * result per entry, in order, in `meta.secret`, the value or
 * `secret_not_found`, with `Cache-Control: no-store`.
 *
 * @param input - The raw body, the secrets of the tenant by full path, and the callback that records each entry before the lookup.
 * @returns The results, or `400 invalid_params` for a malformed document.
 */
export function answerSecretResolutions(input: {
  readonly text: string;
  readonly tenantId: string;
  readonly secrets: ReadonlyMap<string, IFakeStoredSecret>;
  readonly recordResolution: (resolution: IFakeSecretResolution) => void;
}): ISecretSourceAnswer {
  const entries = entriesOf(input.text);
  if (entries === undefined) {
    return sourceErrorOf({
      status: 400,
      code: "invalid_params",
      detail: "The document must hold 1 to 100 entries, each a path and a name.",
      source: { pointer: "/data/attributes/entries" },
    });
  }
  const secret = entries.map(({ path, name }) => {
    input.recordResolution({ tenantId: input.tenantId, path, name });
    const found = input.secrets.get(`${path === "/" ? "" : path}/${name}`);
    if (found !== undefined) return { path, name, value: found.value };
    const detail = "There is no secret at this path.";
    return { path, name, error: { status: "404", code: "secret_not_found", title: detail, detail } };
  });
  return { status: 200, headers: { "cache-control": "no-store" }, body: { meta: { secret } } };
}

/** The entries of a well-formed document; `undefined` for anything else. */
function entriesOf(
  text: string,
): ReadonlyArray<{ readonly path: string; readonly name: string }> | undefined {
  const parsed = attemptSync((): unknown => JSON.parse(text));
  const data = parsed.isOk ? fieldOf(parsed.value, "data") : undefined;
  const entries = fieldOf(fieldOf(data, "attributes"), "entries");
  if (fieldOf(data, "type") !== "secret-resolutions" || !Array.isArray(entries)) return undefined;
  if (entries.length === 0 || entries.length > MAX_ENTRIES) return undefined;
  const checked: Array<{ readonly path: string; readonly name: string }> = [];
  for (const entry of entries) {
    const path = fieldOf(entry, "path");
    const name = fieldOf(entry, "name");
    if (!isSourcePath(path) || !isSourceName(name)) return undefined;
    checked.push({ path, name });
  }
  return checked;
}
