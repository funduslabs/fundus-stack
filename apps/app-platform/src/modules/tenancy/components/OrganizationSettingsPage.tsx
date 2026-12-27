import { Alert, Page, PageHeader, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useOrganizationSettings } from "../hooks/useOrganizationSettings.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { OrganizationSettingsForm } from "./OrganizationSettingsForm.tsx";
import { OrganizationSettingsSections } from "./OrganizationSettingsSections.tsx";

/**
 * The organisation's name, default language and sign-in: enforced single
 * sign-on, accounts created at the first single sign-on, and whether
 * everyone who signs in with an email code needs an authenticator app. Every member
 * reads them; only `platform.manage_organization` changes them, else the
 * form is read-only. Saving sends the `ETag` read, so a change made
 * meanwhile is reported instead of overwritten. Below them, the sections of
 * modules (`platform.organization-settings.sections`).
 *
 * @returns The page.
 */
export function OrganizationSettingsPage(): JSX.Element {
  const { i18n } = useHost();
  const t = useTenancyText();
  const organization = useOrganizationSettings();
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
      <OrganizationSettingsSections />
    </Page>
  );
}
