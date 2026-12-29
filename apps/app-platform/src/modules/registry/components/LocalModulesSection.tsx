import { Alert, DataTable, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useLocalModuleColumns } from "../hooks/useLocalModuleColumns.tsx";
import { useLocalModuleRowActions } from "../hooks/useLocalModuleRowActions.tsx";
import { useOwnLocalModules } from "../hooks/useOwnLocalModules.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { LocalModuleForm } from "./LocalModuleForm.tsx";
import { LocalModulesHelp } from "./LocalModulesHelp.tsx";

/**
 * The development section of the profile, only with
 * `platform.develop_modules`: the user runs modules from their own machine
 * inside the organization, only for themselves, switches them off and
 * removes them, and reads what to check when one does not answer.
 *
 * @returns The section, or nothing without the permission.
 */
export function LocalModulesSection(): JSX.Element | null {
  const t = useRegistryText();
  const { i18n } = useHost();
  const can = useCan();
  const isDeveloper = can(PLATFORM_PERMISSIONS.developModules);
  const modules = useOwnLocalModules(isDeveloper);
  const columns = useLocalModuleColumns();
  const getRowActions = useLocalModuleRowActions(modules.data ?? []);
  if (!isDeveloper) return null;
  return (
    <PageSection title={t.fixed("localModulesTitle")} description={t.fixed("localModulesDescription")}>
      <div className="flex flex-col gap-4">
        <LocalModuleForm modules={modules.data ?? []} />
        {modules.isError ? (
          <Alert tone="danger">{errorText(i18n, modules.error)}</Alert>
        ) : (
          <DataTable
            columns={columns}
            rows={modules.data ?? []}
            getRowId={(module) => module.id}
            getRowLabel={(module) => module.slug ?? module.id}
            getRowActions={getRowActions}
            caption={t("localModulesTitle")}
            isLoading={modules.isPending}
            emptyState={t.fixed("localModulesEmpty")}
          />
        )}
        <LocalModulesHelp />
      </div>
    </PageSection>
  );
}
