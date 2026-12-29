import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { useModuleRows } from "../hooks/useModuleRows.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { moduleWarningsOf } from "../services/moduleWarningsOf.ts";
import { ModuleTrustNotice } from "./ModuleTrustNotice.tsx";
import { ModuleWarnings } from "./ModuleWarnings.tsx";
import { ModulesTable } from "./ModulesTable.tsx";
import { RegisterCustomerModuleDialog } from "./RegisterCustomerModuleDialog.tsx";

/**
 * The organization's modules (`/organization/modules`): every module in
 * registration order with its state, the problems the host found with them
 * on this page, and registering a customer module, also with
 * `?action=register`. Needs `platform.manage_modules`; without it the page
 * is not found, nothing is read and no warning is shown.
 *
 * @returns The page.
 */
export function ModulesPage(): JSX.Element {
  const { session } = useHost();
  return session.permissions.includes(PLATFORM_PERMISSIONS.manageModules) ? <Modules /> : <NotFoundPage />;
}

/**
 * The warnings, the list and the dialog that registers a module.
 *
 * @returns The page.
 */
function Modules(): JSX.Element {
  const t = useRegistryText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.addCustomerModules);
  const { modules, problems } = useHost();
  const { rows, error, refetch } = useModuleRows();
  const [isRegistering, setIsRegistering] = useState(false);
  const registerButton = useRef<HTMLButtonElement>(null);
  useRequestedAction("register", () => setIsRegistering(true));
  const register = !isOff && (
    <Button ref={registerButton} variant="primary" onClick={() => setIsRegistering(true)}>
      <Plus aria-hidden />
      {t.fixed("modulesRegister")}
    </Button>
  );
  return (
    <Page>
      <PageHeader
        title={t.fixed("modulesTitle")}
        description={t.fixed("modulesPageDescription")}
        actions={register}
      />
      <FeatureOffNotice feature={PLATFORM_FEATURES.addCustomerModules} />
      <ModuleWarnings warnings={moduleWarningsOf(problems, modules)} />
      <ModuleTrustNotice />
      <ModulesTable rows={rows} error={error} onRetry={refetch} />
      <RegisterCustomerModuleDialog
        open={isRegistering && !isOff}
        onOpenChange={setIsRegistering}
        returnFocusTo={registerButton}
      />
    </Page>
  );
}
