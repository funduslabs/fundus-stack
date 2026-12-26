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
  const items = [
    {
      key: "redirectUri",
      term: t("detailRedirectUri"),
      details: <IdentityProviderRedirectUri provider={provider} />,
    },
    { key: "issuer", term: t("detailIssuer"), details: <span className="break-all">{provider.issuer}</span> },
    {
      key: "clientId",
      term: t("detailClientId"),
      details: <code className="break-all">{provider.clientId}</code>,
    },
    {
      key: "clientSecret",
      term: t("detailClientSecret"),
      details: t("detailClientSecretSet", {
        changedAt: formatDateTime(language, provider.clientSecretUpdatedAt),
      }),
    },
    { key: "scopes", term: t("detailScopes"), details: (provider.scopes ?? []).join(" ") },
    {
      key: "emailDomains",
      term: t("detailEmailDomains"),
      details: domains.length === 0 ? t("detailEmailDomainsAny") : domains.join(", "),
    },
    { key: "status", term: t("detailStatus"), details: <IdentityProviderStatusBadge provider={provider} /> },
    { key: "created", term: t("detailCreated"), details: formatDateTime(language, provider.createdAt) },
    { key: "updated", term: t("detailUpdated"), details: formatDateTime(language, provider.updatedAt) },
  ];
  return items;
}
