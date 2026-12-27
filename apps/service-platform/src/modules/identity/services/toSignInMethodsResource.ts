import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IIdentityProviderName } from "../interfaces/IIdentityProviderName.ts";
import type { ISignInMethods } from "../interfaces/ISignInMethods.ts";

/**
 * Turns what a host offers for signing in into its `sign-in-methods` resource.
 *
 * @param methods - The id of the realm, whether single sign-on is enforced, the providers and the privacy notice.
 * @returns The JSON:API resource.
 */
export function toSignInMethodsResource(methods: ISignInMethods): IJsonApiResource {
  return {
    type: "sign-in-methods",
    id: methods.id,
    attributes: {
      isEmailCodeAvailable: true,
      isSsoEnforced: methods.isSsoEnforced,
      identityProviders: methods.identityProviders.map((provider: IIdentityProviderName) => ({
        id: provider.id,
        name: provider.name,
      })),
      privacyNoticeUrls: methods.privacyNoticeUrls,
    },
    links: { self: "/api/platform/v1/auth/sign-in-methods" },
  };
}
