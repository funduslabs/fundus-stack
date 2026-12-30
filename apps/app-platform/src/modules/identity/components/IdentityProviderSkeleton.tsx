import {
  Card,
  CardContent,
  CardHeader,
  DescriptionListSkeleton,
  SkeletonGroup,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";

/**
 * The summary of an identity provider while the provider is read.
 *
 * @returns The card with placeholders for the values.
 */
export function IdentityProviderSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useIdentityProvidersText();
  return (
    <SkeletonGroup label={i18n.t("common.loading")}>
      <Card>
        <CardHeader titleAs="h2" title={t.fixed("detailOverview")} />
        <CardContent>
          <DescriptionListSkeleton
            items={[
              { term: t.fixed("detailRedirectUri"), shape: "code" },
              { term: t.fixed("detailIssuer") },
              { term: t.fixed("detailClientId"), shape: "code" },
              { term: t.fixed("detailClientSecret") },
              { term: t.fixed("detailScopes") },
              { term: t.fixed("detailEmailDomains") },
              { term: t.fixed("detailStatus"), shape: "badge" },
              { term: t.fixed("detailCreated") },
              { term: t.fixed("detailUpdated") },
            ]}
          />
        </CardContent>
      </Card>
    </SkeletonGroup>
  );
}
