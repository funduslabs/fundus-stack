import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isSourceName } from "./isSourceName.ts";
import { isSourcePath } from "./isSourcePath.ts";

/**
 * The full path of a secret of the fake secret source, such as
 * `/payments/db/DB_PASSWORD`: a path of the contract followed by a name.
 *
 * @param key - The full path to check.
 * @returns The full path, or `invalid_params` for anything else.
 */
export function fakeSecretKeyOf(key: string): IResult<string, IError<"invalid_params">> {
  const slash = key.lastIndexOf("/");
  const path = slash <= 0 ? "/" : key.slice(0, slash);
  if (slash !== -1 && isSourcePath(path) && isSourceName(key.slice(slash + 1))) return ok(key);
  return err({
    code: "invalid_params",
    detail: `"${key}" is no full path of a secret, such as /payments/db/DB_PASSWORD.`,
  });
}
