import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";

/**
 * Reads the query of an authorisation API operation as the platform does
 * (`readValidatedQuery`): a parameter the operation does not declare is a
 * `400` `invalid_request` with `source.parameter`, and a repeated parameter
 * counts with its last value.
 *
 * @param url - The request URL with its query.
 * @param declared - The query parameters the operation declares.
 * @returns A copy of the URL with one value per parameter, or `invalid_request` for an undeclared one.
 */
export function readAuthzQuery(url: URL, declared: readonly string[]): IResult<URL, IFakeError> {
  const undeclared = [...url.searchParams.keys()].find((name) => !declared.includes(name));
  if (undeclared !== undefined) {
    return err({
      code: "invalid_request",
      detail: `The query parameter ${undeclared} is not supported.`,
      source: { parameter: undeclared },
    });
  }
  const read = new URL(url);
  read.search = "";
  for (const name of new Set(url.searchParams.keys())) {
    read.searchParams.set(name, url.searchParams.getAll(name).at(-1) ?? "");
  }
  return ok(read);
}
