import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IIdentityProviderCheck } from "../interfaces/IIdentityProviderCheck.ts";
import type { IIdentityProviderTest } from "../interfaces/IIdentityProviderTest.ts";

/**
 * Turns the outcome of a test of an identity provider into its
 * `identity-provider-tests` resource, with the provider's id.
 *
 * @param test - The provider and its checks.
 * @returns The JSON:API resource.
 */
export function toIdentityProviderTestResource(test: IIdentityProviderTest): IJsonApiResource {
  return {
    type: "identity-provider-tests",
    id: test.id,
    attributes: {
      isPassed: test.checks.every((check: IIdentityProviderCheck) => check.isPassed),
      checks: test.checks.map((check: IIdentityProviderCheck) => ({
        name: check.name,
        isPassed: check.isPassed,
        reason: check.reason,
      })),
    },
    links: { self: `/api/platform/v1/identity-providers/${test.id}` },
  };
}
