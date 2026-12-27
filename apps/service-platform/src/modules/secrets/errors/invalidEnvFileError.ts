import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `422` of a `.env` file that cannot be imported. The detail names the
 * line of an entry, never its text: in a malformed file, a value can
 * stand where the name should be.
 *
 * @param detail - What is wrong.
 * @returns The `validation_failed` request error.
 */
export function invalidEnvFileError(detail: string): IRequestError {
  return { code: "validation_failed", detail, source: { pointer: "/data/attributes/content" } };
}
