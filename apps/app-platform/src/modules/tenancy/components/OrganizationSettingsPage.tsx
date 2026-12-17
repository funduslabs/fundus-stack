import { Alert, Page, PageHeader, Skeleton } from "@fundusstack/ui";
import { useQuery } from "@tanstack/react-query";
import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import { errorText } from "../../../services/errorText.ts";
import { readDocument } from "../../../services/readDocument.ts";
import type { IOrganizationAttributes } from "../interfaces/IOrganizationAttributes.ts";
import { ORGANIZATION_API_PATH } from "../constants/ORGANIZATION_API_PATH.ts";
import { OrganizationSettingsForm } from "./OrganizationSettingsForm.tsx";

/**
 * The organisation's name, default language and whether everyone who
 * signs in with an email code needs an authenticator app. Every member
 * reads them; only `platform.manage_organization` changes them, else the
 * form is read-only. Saving sends the `ETag` read, so a change made
 * meanwhile is reported instead of overwritten.
 *
 * @returns The page.
 */
export function OrganizationSettingsPage(): JSX.Element {
  const { i18n, fetch } = useHost();
  const t = useTenancyText();
  const key = useScopedQueryKey();
  const organization = useQuery({
    queryKey: key("organization"),
    queryFn: ({ signal }) => readDocument<IOrganizationAttributes>(fetch, ORGANIZATION_API_PATH, signal),
    // Read once: a background refetch would start the form again and drop a draft.
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: false,
  });
  return (
    <Page>
      <PageHeader title={t("title")} />
      {organization.isError ? (
        <Alert tone="danger">{errorText(i18n, organization.error)}</Alert>
      ) : organization.isPending ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        // A new answer (after saving or a conflict) starts the form again from it.
        <OrganizationSettingsForm key={organization.data.etag ?? ""} organization={organization.data} />
      )}
    </Page>
  );
}
