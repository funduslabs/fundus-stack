import { Alert, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { OrganizationSettingsSkeleton } from "./OrganizationSettingsSkeleton.tsx";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { ORGANIZATION_SETTINGS_SECTIONS } from "../../../constants/ORGANIZATION_SETTINGS_SECTIONS.ts";
import { useOrganizationSettings } from "../hooks/useOrganizationSettings.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { OrganizationSettingsForm } from "./OrganizationSettingsForm.tsx";

/**
 * The organisation's name, default language and sign-in: enforced single
 * sign-on, accounts created at the first single sign-on, and whether
 * everyone who signs in with an email code needs an authenticator app. Every member
 * reads them; only `platform.manage_organization` changes them, else the
 * form is read-only. Saving sends the `ETag` read, so a change made
 * meanwhile is reported instead of overwritten. With the slug of a section
 * (`/organization/settings/<section>`) the page opens at it; another one is not found.
 *
 * @returns The page.
 */
export function OrganizationSettingsPage(): JSX.Element {
  const { i18n } = useHost();
  const t = useTenancyText();
  const { section } = useParams({ strict: false });
  const organization = useOrganizationSettings();
  if (section !== undefined && !ORGANIZATION_SETTINGS_SECTIONS.some((slug) => slug === section)) {
    return <NotFoundPage />;
  }
  return (
    <Page>
      <PageHeader title={t.fixed("title")} />
      {organization.isError ? (
        <Alert tone="danger">{errorText(i18n, organization.error)}</Alert>
      ) : organization.isPending ? (
        <OrganizationSettingsSkeleton />
      ) : (
        // A new answer (after saving or a conflict) starts the form again from it.
        <OrganizationSettingsForm key={organization.data.etag ?? ""} organization={organization.data} />
      )}
    </Page>
  );
}
