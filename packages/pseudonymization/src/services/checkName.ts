import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";

/** A schema, prefix or role name that is safe inside double quotes. */
const NAME_PATTERN = /^[a-z][a-z0-9_]{0,40}$/u;

/**
 * Throws `invalid_config` unless the name is lowercase letters, digits and `_`, starting with a letter.
 *
 * @param field - The option the name comes from, named in the error.
 * @param name - The schema, prefix or role name to check.
 * @returns Nothing for a safe name, else `invalid_config`.
 */
export function checkName(field: string, name: string): IResult<void, IError<"invalid_config">> {
  if (NAME_PATTERN.test(name)) return ok(undefined);
  return err({ code: "invalid_config", detail: `${field} must match ${NAME_PATTERN}.` });
}
