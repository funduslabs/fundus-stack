import { Alert, Button, DataTable, Page, PageHeader } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import { MyApplicationsEmpty } from "./MyApplicationsEmpty.tsx";
import { useMyApplicationColumns } from "../hooks/useMyApplicationColumns.tsx";
import { useMyApplications } from "../hooks/useMyApplications.ts";
import { useMyApplicationRowActions } from "../hooks/useMyApplicationRowActions.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * "My applications" (`/account/applications`): the
 * applications (OAuth clients such as MCP clients) the user allowed to act
 * as them, in which products, since when and when last used. Revoking one
 * withdraws its consents in every product and its tokens at once; the
 * application must ask again.
 *
 * @returns The page.
 */
export function MyApplicationsPage(): JSX.Element {
  const t = useRegistryText();
  const applications = useMyApplications();
  const columns = useMyApplicationColumns();
  const { getRowActions, confirmation, close } = useMyApplicationRowActions();
  return (
    <Page>
      <PageHeader title={t.fixed("myApplicationsTitle")} />
      {applications.isError ? (
        <Alert tone="danger" role="alert">
          {t.fixed("myApplicationsLoadFailed")}
        </Alert>
      ) : (
        <DataTable
          caption={t("myApplicationsTitle")}
          columns={columns}
          rows={applications.data?.pages.flatMap((page) => page.data) ?? []}
          getRowId={(application) => application.id}
          getRowLabel={(application) => application.attributes.name}
          getRowActions={getRowActions}
          isLoading={applications.isPending}
          emptyState={<MyApplicationsEmpty />}
        />
      )}
      {applications.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button
            isLoading={applications.isFetchingNextPage}
            onClick={() => void applications.fetchNextPage()}
          >
            {t.fixed("myApplicationsMore")}
          </Button>
        </div>
      )}
      <ConfirmDialog confirmation={confirmation} onClose={close} />
    </Page>
  );
}
