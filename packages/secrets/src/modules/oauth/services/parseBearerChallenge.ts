import type { IBearerChallenge } from "../interfaces/IBearerChallenge.ts";

/** A token (RFC 9110 §5.6.2). */
const TOKEN_PATTERN = /[!#$%&'*+.^_`|~0-9A-Za-z-]+/y;

/** A quoted string (RFC 9110 §5.6.4), its content in group 1. */
const QUOTED_PATTERN = /"((?:[^"\\]|\\.)*)"/y;

/** A token68 credential right after a scheme (RFC 9110 §11.2), ending the challenge. */
const TOKEN68_PATTERN = /[A-Za-z0-9\-._~+/]+=*(?=\s*(?:,|$))/y;

/** Spaces and commas between challenges and parameters. */
const SEPARATOR_PATTERN = /[\s,]*/y;

/**
 * The `resource_metadata` and `scope` of the `Bearer` challenge in a
 * `WWW-Authenticate` header (RFC 9110 §11.6.1); empty when there is none.
 * The header is read challenge by challenge, so a quoted value of another
 * scheme that contains "Bearer" is not mistaken for one.
 */
export function parseBearerChallenge(header: string): IBearerChallenge {
  const challenges: { scheme: string; parameters: Map<string, string> }[] = [];
  let index = 0;
  const match = (pattern: RegExp): RegExpExecArray | null => {
    pattern.lastIndex = index;
    const result = pattern.exec(header);
    if (result !== null) index = pattern.lastIndex;
    return result;
  };
  while (index < header.length) {
    match(SEPARATOR_PATTERN);
    const token = match(TOKEN_PATTERN);
    if (token === null) break;
    const afterToken = index;
    match(/\s*=\s*/y);
    if (index === afterToken || challenges.length === 0) {
      index = afterToken;
      challenges.push({ scheme: token[0].toLowerCase(), parameters: new Map() });
      match(/\s*/y);
      if (match(TOKEN68_PATTERN) === null) index = afterToken;
      continue;
    }
    const value = match(QUOTED_PATTERN)?.[1]?.replace(/\\(.)/g, "$1") ?? match(TOKEN_PATTERN)?.[0];
    if (value === undefined) {
      match(/=*/y);
      continue;
    }
    const parameters = (challenges.at(-1) as { parameters: Map<string, string> }).parameters;
    const name = token[0].toLowerCase();
    if (!parameters.has(name)) parameters.set(name, value);
  }
  const bearer = challenges.find((challenge) => challenge.scheme === "bearer")?.parameters;
  const resourceMetadata = bearer?.get("resource_metadata");
  const scopes = bearer?.get("scope")?.split(" ").filter(Boolean);
  return {
    ...(resourceMetadata === undefined ? {} : { resourceMetadata }),
    ...(scopes === undefined || scopes.length === 0 ? {} : { scopes }),
  };
}
