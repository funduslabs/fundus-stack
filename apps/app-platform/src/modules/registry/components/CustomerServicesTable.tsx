import { useCustomerServices } from "@fundusstack/platform-sdk/react";
import { Button, DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Server } from "lucide-react";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import { useCustomerServiceColumns } from "../hooks/useCustomerServiceColumns.tsx";
import { useCustomerServiceRowActions } from "../hooks/useCustomerServiceRowActions.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { customerServicePathOf } from "../services/customerServicePathOf.ts";
import { RegistryLoadFailed } from "./RegistryLoadFailed.tsx";

/**
 * The customer services of the organization, page by page, each name a
 * link to the service.
 *
 * @returns The table, or why it could not be read.
 */
export function CustomerServicesTable(): JSX.Element {
  const t = useRegistryText();
  const navigate = useNavigate();
  const services = useCustomerServices();
  const columns = useCustomerServiceColumns();
  const { getRowActions, confirmation, close } = useCustomerServiceRowActions();
  if (services.isError)
    return (
      <RegistryLoadFailed
        title={t.fixed("loadFailed")}
        error={services.error}
        onRetry={() => void services.refetch()}
      />
    );
  return (
    <>
      <DataTable
        caption={t("list")}
        columns={columns}
        rows={services.data?.pages.flatMap((page) => page.items) ?? []}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name ?? row.slug ?? row.id}
        getRowActions={getRowActions}
        onRowClick={(row) => void navigate({ to: customerServicePathOf(row.id) })}
        isLoading={services.isPending}
        emptyState={
          <EmptyState icon={<Server />} title={t.fixed("empty")} description={t.fixed("emptyDescription")} />
        }
      />
      {services.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button isLoading={services.isFetchingNextPage} onClick={() => void services.fetchNextPage()}>
            {t.fixed("loadMore")}
          </Button>
        </div>
      )}
      <ConfirmDialog confirmation={confirmation} onClose={close} />
    </>
  );
}
