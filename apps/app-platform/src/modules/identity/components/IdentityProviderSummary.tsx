import { Card, CardContent, CardHeader, DescriptionList } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import { useIdentityProviderFacts } from "../hooks/useIdentityProviderFacts.tsx";
import type { IIdentityProviderProps } from "../interfaces/IIdentityProviderProps.ts";

/**
 * A provider's redirect URI to register at the provider, its issuer,
 * client, scopes, email domains and status. Of the client secret only when
 * it was last set: the platform never returns it.
 *
 * @param props The provider.
 * @returns The card.
 */
export function IdentityProviderSummary({ provider }: IIdentityProviderProps): JSX.Element {
  const t = useIdentityProvidersText();
  const items = useIdentityProviderFacts(provider);
  return (
    <Card>
      <CardHeader titleAs="h2" title={t.fixed("detailOverview")} />
      <CardContent>
        <DescriptionList items={items} />
      </CardContent>
    </Card>
  );
}
