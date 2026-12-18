import type { IApiError } from "@fundusstack/api-client";
import { type IResult, ok } from "@fundusstack/core";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { VersionedServiceAccount } from "../interfaces/VersionedServiceAccount.ts";

/** The service account of a read, without its ETag. */
export function serviceAccountOf(
  read: IResult<VersionedServiceAccount, IApiError>,
): IResult<ServiceAccount, IApiError> {
  return read.isOk ? ok(read.value.serviceAccount) : read;
}
