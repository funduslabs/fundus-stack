import { computeEtag } from "@fundusstack/server-sdk/http";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";

/**
 * The strong `ETag` of a customer service. It leaves out what the platform
 * reads from the manifest (`manifestState`, `manifestReason`,
 * `manifestFetchedAt`), so it changes with what a `PATCH` changes, not with
 * every reading between a `GET` and the `PATCH`.
 *
 * @param customerService - The customer service as stored.
 * @returns The strong `ETag`.
 */
export function customerServiceEtagOf(customerService: ICustomerService): string {
  const resource = toCustomerServiceResource(customerService);
  const {
    manifestState: _state,
    manifestReason: _reason,
    manifestFetchedAt: _fetchedAt,
    declaredSecrets: _declaredSecrets,
    ...attributes
  } = resource.attributes ?? {};
  return computeEtag({ ...resource, attributes });
}
