import { FundusError } from "@fundusstack/core";

/** The `404` of a path that nothing serves here, the same as the platform's for an unknown path. */
export function notFound(path: string): FundusError {
  return new FundusError("not_found", `No operation has the path ${path}.`, { status: 404 });
}
