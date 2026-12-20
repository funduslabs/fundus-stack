import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, Page, PageHeader } from "@fundusstack/ui";
import { Plus } from "lucide-react";
import { type JSX, useRef, useState } from "react";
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
  const { modules, problems } = useHost();
  const { rows, error, refetch } = useModuleRows();
  const [isRegistering, setIsRegistering] = useState(false);
  const registerButton = useRef<HTMLButtonElement>(null);
  useRequestedAction("register", () => setIsRegistering(true));
  const register = (
    <Button ref={registerButton} variant="primary" onClick={() => setIsRegistering(true)}>
      <Plus aria-hidden />
      {t("modulesRegister")}
    </Button>
  );
  return (
    <Page>
      <PageHeader title={t("modulesTitle")} description={t("modulesPageDescription")} actions={register} />
      <ModuleWarnings warnings={moduleWarningsOf(problems, modules)} />
      <ModuleTrustNotice />
      <ModulesTable rows={rows} error={error} onRetry={refetch} />
      <RegisterCustomerModuleDialog
        open={isRegistering}
        onOpenChange={setIsRegistering}
        returnFocusTo={registerButton}
      />
    </Page>
  );
}
