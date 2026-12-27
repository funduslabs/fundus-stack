import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isNormalizedPath } from "@fundusstack/platform-sdk/manifest";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/** `/_modules/<slug>/<path>`, or `/_modules/_check/<slug>/<path>` for the checks; `_check` is never a slug. */
const MODULE_FILE = /^\/_modules\/(_check\/)?([a-z][a-z0-9-]*)\/(.+)$/u;

/**
 * The module and the file a request below `/_modules/` asks for.
 *
 * @param input - The method, the parsed path and the path as the client sent it.
 * @returns The slug, the path below the module's address and whether it is
 *   asked for the checks of the administration (`/_modules/_check/…`),
 *   `invalid_request` for a path that is not in normalized form,
 *   `method_not_allowed` for anything but `GET` and `HEAD`, and `not_found`
 *   for a path that names no file.
 */
export function moduleFileOf(input: {
  readonly method: string;
  readonly path: string;
  readonly rawPath: string;
}): IResult<{ readonly slug: string; readonly path: string; readonly isCheck: boolean }, IRequestError> {
  if (!isNormalizedPath(input.rawPath)) {
    return err({ code: "invalid_request", detail: "The path is not in normalized form." });
  }
  if (input.method !== "GET" && input.method !== "HEAD") {
    return err({
      code: "method_not_allowed",
      detail: `${input.method} is not allowed here.`,
      headers: { allow: "GET, HEAD" },
    });
  }
  const match = MODULE_FILE.exec(input.path);
  if (match?.[2] === undefined || match[3] === undefined) {
    return err({ code: "not_found", detail: "No such module file." });
  }
  return ok({ slug: match[2], path: match[3], isCheck: match[1] !== undefined });
}
