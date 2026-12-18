import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { tenantUrlHostProblemOf } from "../../../services/tenantUrlHostProblemOf.ts";
import type { CustomerServiceTargetInput } from "../interfaces/CustomerServiceTargetInput.ts";
import { certificateAuthorityProblemOf } from "./certificateAuthorityProblemOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Checks the members a customer service is reached with, else `422`
 * `validation_failed` with the pointer of the first member it cannot use: a
 * URL that is not `https`, that carries a user name, a password, a query or
 * a fragment, or whose host is a forbidden IP address
 * (`tenantUrlHostProblemOf`), or a certificate authority that is not a PEM
 * of usable certificate authorities (`certificateAuthorityProblemOf`).
 *
 * @param context - The configuration of the application.
 * @param input - The URL and the certificate authority, if the request sets them.
 * @returns Nothing, or why a member cannot be used.
 */
export function assertCustomerServiceTarget(
  context: ApplicationContext,
  input: CustomerServiceTargetInput,
): IResult<void, RequestError> {
  const urlProblem = input.url === undefined ? undefined : urlProblemOf(context, input.url);
  if (urlProblem !== undefined) return err(invalid("/data/attributes/url", urlProblem));
  const authorityProblem =
    input.certificateAuthority === undefined
      ? undefined
      : certificateAuthorityProblemOf(input.certificateAuthority);
  if (authorityProblem !== undefined) {
    return err(invalid("/data/attributes/certificateAuthority", authorityProblem));
  }
  return ok(undefined);
}

/** What is wrong with the URL, or `undefined` when it is usable. */
function urlProblemOf(context: ApplicationContext, value: string): string | undefined {
  const url = new URL(value);
  if (url.protocol !== "https:") return "The URL must be https.";
  if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    return "The URL must have no user name, password, query or fragment.";
  }
  return tenantUrlHostProblemOf(usePlatformConfig(), { url, throughGateway: true });
}

/** The `422` of one member. */
function invalid(pointer: string, detail: string): RequestError {
  return { code: "validation_failed", detail, source: { pointer } };
}
