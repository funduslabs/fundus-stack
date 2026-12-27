import { FundusError } from "@fundusstack/platform-sdk/core";

/**
 * The `404` of a path that nothing serves here, the same as the platform's for an unknown path.
 *
 * @param path - The path of the request, named in the error's detail.
 * @returns The `not_found` error to throw.
 */
export function notFound(path: string): FundusError {
  return new FundusError("not_found", `No operation has the path ${path}.`, { status: 404 });
}
