import type { ISecretReference } from "../interfaces/ISecretReference.ts";

/** A segment of a mount or path; `.` and `..` are refused separately. */
const SEGMENT = "[A-Za-z0-9_.~@+=-]+";
/** The pattern of a reference. */
function referencePattern(): RegExp {
  return new RegExp(
    `^vault://(${SEGMENT})/(${SEGMENT}(?:/${SEGMENT})*)(?:\\?version=([1-9][0-9]{0,9}))?#([A-Za-z0-9_.-]+)$`,
  );
}

/**
 * Parses a secret reference, `vault://<mount>/<path>[?version=<n>]#<field>`,
 * e.g. `vault://secret/mcp/github#token` or, pinned to version 3,
 * `vault://secret/mcp/github?version=3#token`.
 *
 * Returns `undefined` for anything else, including `.` or `..` segments,
 * empty segments, query strings other than `?version=<n>` and other schemes.
 *
 * @param text - The reference text, e.g. from configuration.
 * @returns The parsed reference, or `undefined` when the text is not a valid reference.
 */
export function parseSecretReference(text: string): ISecretReference | undefined {
  const match = referencePattern().exec(text);
  if (match === null) return undefined;
  const [, mount = "", path = "", version, field = ""] = match;
  if ([mount, ...path.split("/")].some((segment) => segment === "." || segment === "..")) return undefined;
  return version === undefined
    ? { scheme: "vault", mount, path, field }
    : { scheme: "vault", mount, path, field, version: Number(version) };
}
