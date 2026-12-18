import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { tenantUrlHostProblemOf } from "../../../services/tenantUrlHostProblemOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Checks that a customer module can be reached through the gateway: it must
 * be `https` and carry no user name, password, query or fragment, and its
 * host must be no forbidden IP address (`tenantUrlHostProblemOf`), else
 * `422` `validation_failed` with the pointer of the URL. A URL left out is
 * not checked.
 *
 * @param context - The configuration of the application.
 * @param value - The URL, if the request sets one.
 * @returns Nothing, or why the URL cannot be used.
 */
export function assertCustomerModuleUrl(
  context: ApplicationContext,
  value: string | undefined,
): IResult<void, RequestError> {
  if (value === undefined) return ok(undefined);
  const url = new URL(value);
  if (url.protocol !== "https:") return err(invalid("The URL must be https."));
  if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    return err(invalid("The URL must have no user name, password, query or fragment."));
  }
  const problem = tenantUrlHostProblemOf(usePlatformConfig(), { url, throughGateway: true });
  return problem === undefined ? ok(undefined) : err(invalid(problem));
}

/** The `422` of the URL. */
function invalid(detail: string): RequestError {
  return { code: "validation_failed", detail, source: { pointer: "/data/attributes/url" } };
}
