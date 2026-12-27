import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { platformError } from "../errors/platformError.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";
import { readServiceAccountById } from "./readServiceAccountById.ts";
import { sameRepresentation } from "./sameRepresentation.ts";

/**
 * The `ETag` of the account as the caller last read it: refused with
 * `412` when its representation changed since. The platform's `ETag` is
 * a hash of that representation, so an equal representation has the
 * caller's `ETag`, and any change (a write in the same millisecond, an
 * expiry that changed the status) is refused.
 *
 * @param api - The openapi-fetch client of the platform.
 * @param expected - The service account as the caller last read it.
 * @returns The `ETag` to send in `If-Match`.
 */
export async function serviceAccountEtagOf(
  api: IPlatformApi,
  expected: IServiceAccount,
): Promise<IResult<string, IApiError>> {
  const current = await readServiceAccountById(api, expected.id);
  if (!current.isOk) return current;
  const { serviceAccount, etag } = current.value;
  if (!sameRepresentation(serviceAccount, expected)) {
    return err(
      platformError(
        "precondition_failed",
        "The service account changed since it was read. Read it again and retry.",
      ),
    );
  }
  if (etag === "") return err(malformedAnswer("GET /organization/service-accounts/{id}"));
  return ok(etag);
}
