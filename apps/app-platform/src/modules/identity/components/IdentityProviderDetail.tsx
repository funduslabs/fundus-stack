import { FundusError } from "@fundusstack/platform-sdk/core";
import { useIdentityProvider } from "@fundusstack/platform-sdk/react";
import { Alert, Button, EmptyState, Skeleton } from "@fundusstack/module-sdk/components";
import { Lock } from "lucide-react";
import type { JSX } from "react";
import { IdentityProviderSkeleton } from "./IdentityProviderSkeleton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderDetailProps } from "../interfaces/IIdentityProviderDetailProps.ts";
import { IdentityProviderOverview } from "./IdentityProviderOverview.tsx";
import { IdentityProviderShell } from "./IdentityProviderShell.tsx";

/**
 * One provider by its id: loading, missing, failed with a way to try
 * again, or its overview.
 *
 * @param props The id of the provider.
 * @returns The page.
 */
export function IdentityProviderDetail({ identityProviderId }: IIdentityProviderDetailProps): JSX.Element {
  const t = useIdentityProvidersText();
  const { i18n } = useHost();
  const provider = useIdentityProvider(identityProviderId);
  if (provider.data !== undefined) return <IdentityProviderOverview provider={provider.data} />;
  if (!provider.isError) {
    return (
      <IdentityProviderShell title={<Skeleton className="h-8 w-56" />} isBusy>
        <IdentityProviderSkeleton />
      </IdentityProviderShell>
    );
  }
  const isMissing = provider.error instanceof FundusError && provider.error.code === "not_found";
  const retry = <Button onClick={() => void provider.refetch()}>{i18n.fixed("common.retry")}</Button>;
  return (
    <IdentityProviderShell title={t.fixed("title")}>
      {isMissing ? (
        <EmptyState icon={<Lock />} title={t.fixed("detailNotFound")} />
      ) : (
        <Alert tone="danger" title={t.fixed("loadFailed")} actions={retry}>
          {errorText(i18n, provider.error)}
        </Alert>
      )}
    </IdentityProviderShell>
  );
}
