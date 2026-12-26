import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Page, PageHeader, PageSection } from "../../components/components/Page.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { ApiKeysSection } from "./ApiKeysSection.tsx";
import { SignInSection } from "./SignInSection.tsx";
import { TenantSection } from "./TenantSection.tsx";

/**
 * The settings page of the example console's tenant.
 *
 * @returns The page.
 */
export function SettingsPage(): JSX.Element {
  const t = useConsoleText();
  return (
    <Page>
      <PageHeader
        title={t("console.settingsPage.settings")}
        description={t("console.settingsPage.configureHowThisTenantSigns")}
      />
      <TenantSection />
      <SignInSection />
      <ApiKeysSection />
      <PageSection
        title={t("console.settingsPage.deleteTenant")}
        description={t("console.settingsPage.removesAllServersPoliciesAnd")}
        actions={<Button variant="danger">{t("console.settingsPage.deleteTenant")}</Button>}
      />
    </Page>
  );
}
