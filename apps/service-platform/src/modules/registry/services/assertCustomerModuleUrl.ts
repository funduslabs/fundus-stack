import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { tenantUrlHostProblemOf } from "../../../services/tenantUrlHostProblemOf.ts";

/**
 * Checks that a customer module can be reached through the gateway: it must
 * be `https` and carry no user name, password, query or fragment, and its
 * host must be no forbidden IP address (`tenantUrlHostProblemOf`), else
 * `422` `validation_failed` with the pointer of the URL. A URL left out is
 * not checked.
 *
 * @param value - The URL, if the request sets one.
 * @returns Nothing, or why the URL cannot be used.
 */
export function assertCustomerModuleUrl(value: string | undefined): IResult<void, IRequestError> {
  if (value === undefined) return ok(undefined);
  const url = new URL(value);
  if (url.protocol !== "https:") return err(invalid("The URL must be https."));
  if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    return err(invalid("The URL must have no user name, password, query or fragment."));
  }
  const problem = tenantUrlHostProblemOf(url);
  return problem === undefined ? ok(undefined) : err(invalid(problem));
}

/** The `422` of the URL. */
function invalid(detail: string): IRequestError {
  return { code: "validation_failed", detail, source: { pointer: "/data/attributes/url" } };
}
