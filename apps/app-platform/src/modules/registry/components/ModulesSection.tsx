import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, PageSection } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useRef, useState } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useModuleRows } from "../hooks/useModuleRows.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { administeredModulesOf } from "../services/administeredModulesOf.ts";
import { moduleWarningsOf } from "../services/moduleWarningsOf.ts";
import { ModuleWarnings } from "./ModuleWarnings.tsx";
import { ModulesTable } from "./ModulesTable.tsx";
import { RegisterCustomerModuleDialog } from "./RegisterCustomerModuleDialog.tsx";

/**
 * The customer modules in registration order with their state, before them the
 * modules of the installation unless the products have a page of their own,
 * the problems the host found with the listed modules on this page, and registering a customer
 * module, also with `?action=register-module`.
 *
 * @returns The section.
 */
export function ModulesSection(): JSX.Element {
  const t = useRegistryText();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.addCustomerModules);
  const { modules, problems } = useHost();
  const { rows, error, refetch } = useModuleRows();
  const [isRegistering, setIsRegistering] = useState(false);
  const registerButton = useRef<HTMLButtonElement>(null);
  useRequestedAction("register-module", () => setIsRegistering(true));
  const register = !isOff && (
    <Button ref={registerButton} variant="primary" onClick={() => setIsRegistering(true)}>
      <Plus aria-hidden />
      {t.fixed("modulesRegister")}
    </Button>
  );
  return (
    <PageSection
      title={t.fixed("modulesTitle")}
      description={t.fixed("modulesPageDescription")}
      actions={register}
    >
      <FeatureOffNotice feature={PLATFORM_FEATURES.addCustomerModules} />
      <ModuleWarnings warnings={moduleWarningsOf(problems, administeredModulesOf(modules))} />
      <ModulesTable rows={rows} error={error} onRetry={refetch} />
      <RegisterCustomerModuleDialog
        open={isRegistering && !isOff}
        onOpenChange={setIsRegistering}
        returnFocusTo={registerButton}
      />
    </PageSection>
  );
}
