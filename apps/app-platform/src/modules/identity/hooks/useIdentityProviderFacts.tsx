import type { IIdentityProvider } from "@fundusstack/platform-sdk";
import type { IDescriptionListItem } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { IdentityProviderRedirectUri } from "../components/IdentityProviderRedirectUri.tsx";
import { IdentityProviderStatusBadge } from "../components/IdentityProviderStatusBadge.tsx";
import { useIdentityProvidersText } from "./useIdentityProvidersText.ts";

/**
 * The facts of a provider for its summary: redirect URI, issuer, client,
 * when its secret was last set (never the secret), scopes, email domains,
 * status and times.
 *
 * @param provider The provider.
 * @returns The items of the description list.
 */
export function useIdentityProviderFacts(provider: IIdentityProvider): IDescriptionListItem[] {
  const t = useIdentityProvidersText();
  const { language } = useHost().i18n;
  const domains = provider.emailDomains ?? [];
  const { clientId, issuer } = provider;
  return [
    {
      key: "redirectUri",
      term: t.fixed("detailRedirectUri"),
      details: <IdentityProviderRedirectUri provider={provider} />,
    },
    { key: "issuer", term: t.fixed("detailIssuer"), details: <span className="break-all">{issuer}</span> },
    {
      key: "clientId",
      term: t.fixed("detailClientId"),
      details: <code className="break-all">{clientId}</code>,
    },
    {
      key: "clientSecret",
      term: t.fixed("detailClientSecret"),
      details: t("detailClientSecretSet", {
        changedAt: formatDateTime(language, provider.clientSecretUpdatedAt),
      }),
    },
    { key: "scopes", term: t.fixed("detailScopes"), details: (provider.scopes ?? []).join(" ") },
    {
      key: "emailDomains",
      term: t.fixed("detailEmailDomains"),
      details: domains.length === 0 ? t.fixed("detailEmailDomainsAny") : domains.join(", "),
    },
    {
      key: "status",
      term: t.fixed("detailStatus"),
      details: <IdentityProviderStatusBadge provider={provider} />,
    },
    { key: "created", term: t.fixed("detailCreated"), details: formatDateTime(language, provider.createdAt) },
    { key: "updated", term: t.fixed("detailUpdated"), details: formatDateTime(language, provider.updatedAt) },
  ];
}
