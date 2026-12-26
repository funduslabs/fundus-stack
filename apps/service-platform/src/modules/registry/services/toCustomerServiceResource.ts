import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { declaredSecretsAttributeOf } from "./declaredSecretsAttributeOf.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";

/**
 * Turns a customer service into its `customer-services` resource.
 *
 * @param customerService - The customer service as stored.
 * @returns The `customer-services` resource.
 */
export function toCustomerServiceResource(customerService: ICustomerService): IJsonApiResource {
  return {
    type: "customer-services",
    id: customerService.id,
    attributes: {
      slug: customerService.slug,
      name: customerService.name,
      url: customerService.url,
      certificateAuthority: customerService.certificateAuthority,
      status: customerService.status,
      manifestState: customerService.manifestState,
      manifestReason: customerService.manifestReason,
      manifestFetchedAt: customerService.manifestFetchedAt?.toISOString() ?? null,
      declaredSecrets: declaredSecretsAttributeOf(customerService.manifest),
      createdAt: customerService.createdAt.toISOString(),
      updatedAt: customerService.updatedAt.toISOString(),
    },
    relationships: {
      serviceAccount: {
        data:
          customerService.serviceAccountId === null
            ? null
            : { type: "service-accounts", id: customerService.serviceAccountId },
      },
    },
    links: { self: `/api/platform/v1/organization/customer-services/${customerService.id}` },
  };
}
