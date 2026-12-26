import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * Checks that a URL is the address of a module on the developer's own
 * machine: the scheme `http` or `https`, the host `localhost` or
 * `127.0.0.1`, a port, no user name or password and nothing but the root
 * path, so that the browser can be allowed to load exactly this origin; else
 * `422` `validation_failed` with the pointer of the URL. A URL left out is
 * not checked.
 *
 * @param value - The URL, if the request sets one.
 * @returns Nothing, or why the URL cannot be used.
 */
export function assertLocalModuleUrl(value: string | undefined): IResult<void, IRequestError> {
  if (value === undefined) return ok(undefined);
  const url = new URL(value);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return err(invalid("The URL must be http or https."));
  }
  if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    return err(invalid("The host must be localhost or 127.0.0.1."));
  }
  if (url.port === "") return err(invalid("The URL must have a port."));
  const hasExtraParts = [url.username, url.password, url.search, url.hash].some((part) => part !== "");
  if (hasExtraParts || url.pathname !== "/") {
    return err(invalid("The URL must be the origin only: no user name, password, path, query or fragment."));
  }
  return ok(undefined);
}

/** The `422` of the URL. */
function invalid(detail: string): IRequestError {
  return { code: "validation_failed", detail, source: { pointer: "/data/attributes/url" } };
}
