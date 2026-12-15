import { FundusError } from "@fundusstack/core";

/**
 * Throws `422` `validation_failed` with the pointer of the URL when a
 * customer module cannot be reached through the gateway: it must be `https`
 * and carry no user name, password, query or fragment. A URL left out is not
 * checked.
 */
export function assertCustomerModuleUrl(value: string | undefined): void {
  if (value === undefined) return;
  const url = new URL(value);
  if (url.protocol !== "https:") throw invalid("The URL must be https.");
  if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    throw invalid("The URL must have no user name, password, query or fragment.");
  }
}

/** The `422` of the URL. */
function invalid(detail: string): FundusError {
  return new FundusError("validation_failed", detail, {
    status: 422,
    details: { source: { pointer: "/data/attributes/url" } },
  });
}
