import { FundusError } from "@fundusstack/core";

/**
 * Throws `422` `validation_failed` with the pointer of the URL unless it is
 * the address of a module on the developer's own machine: the scheme `http`
 * or `https`, the host `localhost` or `127.0.0.1`, a port, no user name or
 * password and nothing but the root path, so that the browser can be allowed
 * to load exactly this origin. A URL left out is not checked.
 */
export function assertLocalModuleUrl(value: string | undefined): void {
  if (value === undefined) return;
  const url = new URL(value);
  if (url.protocol !== "http:" && url.protocol !== "https:") throw invalid("The URL must be http or https.");
  if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    throw invalid("The host must be localhost or 127.0.0.1.");
  }
  if (url.port === "") throw invalid("The URL must have a port.");
  if (
    url.username !== "" ||
    url.password !== "" ||
    url.pathname !== "/" ||
    url.search !== "" ||
    url.hash !== ""
  ) {
    throw invalid("The URL must be the origin only: no user name, password, path, query or fragment.");
  }
}

/** The `422` of the URL. */
function invalid(detail: string): FundusError {
  return new FundusError("validation_failed", detail, {
    status: 422,
    details: { source: { pointer: "/data/attributes/url" } },
  });
}
