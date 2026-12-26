import { useIdentityProviders } from "@fundusstack/platform-sdk/react";
import { Button, Card, DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useIdentityProviderColumns } from "../hooks/useIdentityProviderColumns.tsx";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import { identityProviderPathOf } from "../services/identityProviderPathOf.ts";
import { IdentityProvidersFailure } from "./IdentityProvidersFailure.tsx";

/**
 * The organization's identity providers, page by page, each row a way to
 * the provider; or why they could not be read.
 *
 * @returns The table.
 */
export function IdentityProvidersTable(): JSX.Element {
  const t = useIdentityProvidersText();
  const { i18n } = useHost();
  const navigate = useNavigate();
  const providers = useIdentityProviders();
  const columns = useIdentityProviderColumns();
  if (providers.isError)
    return <IdentityProvidersFailure error={providers.error} onRetry={() => void providers.refetch()} />;
  return (
    <Card>
      <DataTable
        caption={t("list")}
        columns={columns}
        rows={providers.data?.pages.flatMap((page) => page.items) ?? []}
        getRowId={(row) => row.id}
        onRowClick={(row) => void navigate({ to: identityProviderPathOf(row.id) })}
        getRowLabel={(row) => row.name ?? row.id}
        isLoading={providers.isPending}
        emptyState={<EmptyState icon={<Lock />} title={t("empty")} description={t("emptyDescription")} />}
      />
      {providers.hasNextPage && (
        <div className="flex justify-center border-t border-border-subtle p-3">
          <Button
            size="sm"
            variant="ghost"
            disabled={providers.isFetchingNextPage}
            onClick={() => void providers.fetchNextPage()}
          >
            {i18n.t("common.loadMore")}
          </Button>
        </div>
      )}
    </Card>
  );
}
