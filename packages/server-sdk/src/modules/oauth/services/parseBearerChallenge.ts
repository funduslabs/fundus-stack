import type { IAuthenticationChallenge } from "../interfaces/IAuthenticationChallenge.ts";
import type { IBearerChallenge } from "../interfaces/IBearerChallenge.ts";
import type { IHeaderReader } from "../interfaces/IHeaderReader.ts";
import { headerReaderOf } from "./headerReaderOf.ts";

/** A token (RFC 9110 §5.6.2). */
const TOKEN_PATTERN = /[!#$%&'*+.^_`|~0-9A-Za-z-]+/y;

/** A quoted string (RFC 9110 §5.6.4), its content in group 1. */
const QUOTED_PATTERN = /"((?:[^"\\]|\\.)*)"/y;

/** A token68 credential right after a scheme (RFC 9110 §11.2), ending the challenge. */
const TOKEN68_PATTERN = /[A-Za-z0-9\-._~+/]+=*(?=\s*(?:,|$))/y;

/** Spaces and commas between challenges and parameters. */
const SEPARATOR_PATTERN = /[\s,]*/y;

/** The `=` between a parameter's name and value. */
const EQUALS_PATTERN = /\s*=\s*/y;

/**
 * The `resource_metadata` and `scope` of the `Bearer` challenge in a
 * `WWW-Authenticate` header (RFC 9110 §11.6.1); empty when there is none.
 * The header is read challenge by challenge, so a quoted value of another
 * scheme that contains "Bearer" is not mistaken for one.
 *
 * @param header - The value of the `WWW-Authenticate` header.
 * @returns The `resource_metadata` URL and the scopes of the challenge; empty fields when absent.
 */
export function parseBearerChallenge(header: string): IBearerChallenge {
  const bearer = challengesOf(header).find((challenge) => challenge.scheme === "bearer")?.parameters;
  const resourceMetadata = bearer?.get("resource_metadata");
  const scopes = bearer?.get("scope")?.split(" ").filter(Boolean);
  return {
    ...(resourceMetadata === undefined ? {} : { resourceMetadata }),
    ...(scopes === undefined || scopes.length === 0 ? {} : { scopes }),
  };
}

/** Every challenge of the header, in order. */
function challengesOf(header: string): IAuthenticationChallenge[] {
  const challenges: IAuthenticationChallenge[] = [];
  const reader = headerReaderOf(header);
  while (!reader.isDone()) {
    reader.match(SEPARATOR_PATTERN);
    const token = reader.match(TOKEN_PATTERN);
    if (token === null) break;
    const name = token[0].toLowerCase();
    const current = challenges.at(-1);
    const afterToken = reader.position();
    reader.match(EQUALS_PATTERN);
    if (reader.position() === afterToken || current === undefined) {
      reader.moveTo(afterToken);
      challenges.push(readScheme(reader, name));
    } else {
      readParameter(reader, current, name);
    }
  }
  return challenges;
}

/** A new challenge of this scheme; a token68 credential after it is skipped. */
function readScheme(reader: IHeaderReader, scheme: string): IAuthenticationChallenge {
  const afterScheme = reader.position();
  reader.match(/\s*/y);
  if (reader.match(TOKEN68_PATTERN) === null) reader.moveTo(afterScheme);
  return { scheme, parameters: new Map() };
}

/** The value of a parameter, added to the challenge unless it has the name already. */
function readParameter(reader: IHeaderReader, challenge: IAuthenticationChallenge, name: string): void {
  const value =
    reader.match(QUOTED_PATTERN)?.[1]?.replace(/\\(.)/g, "$1") ?? reader.match(TOKEN_PATTERN)?.[0];
  if (value === undefined) {
    reader.match(/=*/y);
    return;
  }
  if (!challenge.parameters.has(name)) challenge.parameters.set(name, value);
}
