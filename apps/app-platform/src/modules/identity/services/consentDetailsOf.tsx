import type { IDescriptionListItem } from "@fundusstack/module-sdk/components";
import type { IAuthorization } from "../interfaces/IAuthorization.ts";
import type { IIdentityTranslate } from "../interfaces/IIdentityTranslate.ts";
import { hostOf } from "./hostOf.ts";
import { productNameOf } from "./productNameOf.ts";

/**
 * The application, product, callback host and website of an authorization,
 * so look-alike names can be told apart.
 *
 * @param t The texts of the screen.
 * @param authorization The authorization.
 * @returns The items of its description list.
 */
export function consentDetailsOf(
  t: IIdentityTranslate,
  authorization: IAuthorization,
): readonly IDescriptionListItem[] {
  const product = productNameOf(authorization);
  const { clientUri } = authorization;
  return [
    { key: "application", term: t.fixed("consentApplication"), details: authorization.clientName },
    ...(product === null ? [] : [{ key: "product", term: t.fixed("consentProduct"), details: product }]),
    { key: "returnsTo", term: t.fixed("consentReturnsTo"), details: hostDetails(authorization.redirectUri) },
    ...(clientUri === null
      ? []
      : [{ key: "website", term: t.fixed("consentWebsite"), details: hostDetails(clientUri) }]),
  ];
}

/**
 * The host a URL leads to, in a monospace font that shows look-alike characters.
 *
 * @param uri The URL.
 * @returns The details of its description list item.
 */
function hostDetails(uri: string): IDescriptionListItem["details"] {
  return <span className="font-mono break-all">{hostOf(uri)}</span>;
}
