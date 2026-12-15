import { FundusError } from "@fundusstack/core";

/**
 * Reads the query of an authorisation API operation as the platform does
 * (`readValidatedQuery`): a parameter the operation does not declare is a
 * `400` `invalid_request` with `source.parameter`, and a repeated parameter
 * counts with its last value. Returns the URL with one value per parameter.
 */
export function readAuthzQuery(url: URL, declared: readonly string[]): URL {
  const undeclared = [...url.searchParams.keys()].find((name) => !declared.includes(name));
  if (undeclared !== undefined) {
    throw new FundusError("invalid_request", `The query parameter ${undeclared} is not supported.`, {
      status: 400,
      details: { source: { parameter: undeclared } },
    });
  }
  const read = new URL(url);
  read.search = "";
  for (const name of new Set(url.searchParams.keys())) {
    read.searchParams.set(name, url.searchParams.getAll(name).at(-1) ?? "");
  }
  return read;
}
