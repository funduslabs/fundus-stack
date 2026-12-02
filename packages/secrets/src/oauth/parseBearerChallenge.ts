import type { BearerChallenge } from "./interfaces/BearerChallenge.ts";

/** One `name=value` or `name="value"` parameter of a challenge. */
const PARAMETER_PATTERN = /([A-Za-z0-9_-]+)\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^\s,"]+))/y;

/**
 * The `resource_metadata` and `scope` of the `Bearer` challenge in a
 * `WWW-Authenticate` header; empty when there is none. Other schemes in
 * the same header are skipped.
 */
export function parseBearerChallenge(header: string): BearerChallenge {
  const start = /(?:^|[\s,])Bearer(?=\s|$)/i.exec(header);
  if (start === null) return {};
  const parameters = new Map<string, string>();
  let index = start.index + start[0].length;
  for (;;) {
    while (index < header.length && /[\s,]/.test(header.charAt(index))) index += 1;
    PARAMETER_PATTERN.lastIndex = index;
    const match = PARAMETER_PATTERN.exec(header);
    if (match === null) break;
    const name = (match[1] as string).toLowerCase();
    if (!parameters.has(name)) parameters.set(name, match[2]?.replace(/\\(.)/g, "$1") ?? match[3] ?? "");
    index = PARAMETER_PATTERN.lastIndex;
  }
  const resourceMetadata = parameters.get("resource_metadata");
  const scopes = parameters.get("scope")?.split(" ").filter(Boolean);
  return {
    ...(resourceMetadata === undefined ? {} : { resourceMetadata }),
    ...(scopes === undefined || scopes.length === 0 ? {} : { scopes }),
  };
}
