import type { IApiError } from "@fundusstack/api-client";
import { type IResult, ok } from "@fundusstack/core";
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
