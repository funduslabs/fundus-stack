import { Alert, Code } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IModuleWarning } from "../interfaces/IModuleWarning.ts";
import type { IModuleWarningsProps } from "../interfaces/IModuleWarningsProps.ts";

/** The title of each kind of warning. */
const TITLES = {
  module_defective: "modulesWarningDefective",
  module_unavailable: "modulesWarningUnavailable",
  plugin_ignored: "modulesWarningPluginIgnored",
  first_plugin_used: "modulesWarningConflict",
} as const satisfies Record<IModuleWarning["kind"], string>;

/**
 * The problems the host found with the modules on this page, live, each
 * with the modules it names and the reason of the check. They are shown
 * here only and never sent to a service.
 *
 * @param props The warnings.
 * @returns The list of warnings, or nothing.
 */
export function ModuleWarnings({ warnings }: IModuleWarningsProps): JSX.Element | null {
  const t = useRegistryText();
  if (warnings.length === 0) return null;
  return (
    <section aria-label={t("modulesWarningsTitle")} className="mb-5">
      <ul className="flex flex-col gap-3">
        {warnings.map((warning) => (
          <li key={warning.key}>
            <Alert
              tone={warning.kind === "module_defective" ? "danger" : "warning"}
              title={t(TITLES[warning.kind], { modules: warning.modules.join(", ") })}
            >
              {warning.extensionPoint !== undefined && (
                <p>
                  {t.fixed("modulesWarningExtensionPoint")} <Code>{warning.extensionPoint}</Code>
                </p>
              )}
              <p>
                {t.fixed("statusReason")} {warning.reason}
              </p>
            </Alert>
          </li>
        ))}
      </ul>
    </section>
  );
}
