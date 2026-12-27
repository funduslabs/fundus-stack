import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";
import type { IVersionedServiceAccount } from "../interfaces/IVersionedServiceAccount.ts";

/**
 * The service account of a read, without its ETag.
 *
 * @param read - The versioned service account that was read, or the error of the read.
 * @returns The service account, or the error of the read unchanged.
 */
export function serviceAccountOf(
  read: IResult<IVersionedServiceAccount, IApiError>,
): IResult<IServiceAccount, IApiError> {
  return read.isOk ? ok(read.value.serviceAccount) : read;
}
