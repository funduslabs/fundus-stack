import { useCustomerServices } from "@fundusstack/platform-sdk/react";
import { Alert, Button, DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Server } from "lucide-react";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useCustomerServiceColumns } from "../hooks/useCustomerServiceColumns.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { customerServicePathOf } from "../services/customerServicePathOf.ts";

/**
 * The customer services of the organization, page by page, each name a
 * link to the service.
 *
 * @returns The table, or why it could not be read.
 */
export function CustomerServicesTable(): JSX.Element {
  const t = useRegistryText();
  const { i18n } = useHost();
  const navigate = useNavigate();
  const services = useCustomerServices();
  const columns = useCustomerServiceColumns();
  if (services.isError) {
    const retry = (
      <Button size="sm" onClick={() => void services.refetch()}>
        {t("retry")}
      </Button>
    );
    return (
      <Alert tone="danger" title={t("loadFailed")} actions={retry}>
        {errorText(i18n, services.error)}
      </Alert>
    );
  }
  return (
    <>
      <DataTable
        caption={t("list")}
        columns={columns}
        rows={services.data?.pages.flatMap((page) => page.items) ?? []}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name ?? row.slug ?? row.id}
        onRowClick={(row) => void navigate({ to: customerServicePathOf(row.id) })}
        isLoading={services.isPending}
        emptyState={<EmptyState icon={<Server />} title={t("empty")} description={t("emptyDescription")} />}
      />
      {services.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button isLoading={services.isFetchingNextPage} onClick={() => void services.fetchNextPage()}>
            {t("loadMore")}
          </Button>
        </div>
      )}
    </>
  );
}
