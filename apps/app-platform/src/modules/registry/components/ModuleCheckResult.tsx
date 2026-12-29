import { Alert, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useModuleCheckState } from "../hooks/useModuleCheckState.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";
import type { IModuleCheckState } from "../interfaces/IModuleCheckState.ts";
import { moduleWarningsOf } from "../services/moduleWarningsOf.ts";
import { ModuleWarnings } from "./ModuleWarnings.tsx";

/** The text of each step of the checks, in their order. */
const STEPS = ["modulesCheckLoaded", "modulesCheckConfiguration", "modulesCheckPlugins"] as const;

/**
 * The checks of a customer module that ran in this browser on this page:
 * whether it loaded through the module proxy, whether its configuration
 * passed the host's checks (valid fields, the registered slug, the platform
 * version, its extension points, the `meta` of its plugins, `isEnabled`), and
 * which of its plugins would be ignored or lose a conflict with a module on
 * the page. It is shown here only and never sent to a service.
 *
 * @param props The module as read.
 * @returns The section, or nothing before any checks ran.
 */
export function ModuleCheckResult({ module }: ICustomerModuleProps): JSX.Element | null {
  const t = useRegistryText();
  const { modules } = useHost();
  const state = useModuleCheckState(module.id);
  if (state === undefined) return null;
  const name = module.name ?? module.slug ?? "";
  const failedStep = failedStepOf(state);
  return (
    <PageSection title={t.fixed("modulesCheckTitle")} description={t.fixed("modulesCheckDescription")}>
      <div className="flex flex-col gap-3">
        <Alert tone={toneOf(state)} title={t(titleOf(state), { name })}>
          {state.check?.reason !== undefined && (
            <p>
              {t.fixed("statusReason")} {state.check.reason}
            </p>
          )}
        </Alert>
        {!state.isChecking && (
          <ul aria-label={t("modulesCheckSteps")} className="flex flex-col gap-1">
            {STEPS.map((step, index) => (
              <li key={step}>
                {t("modulesCheckStep", { step: t(step), result: t(stepResultOf(index, failedStep)) })}
              </li>
            ))}
          </ul>
        )}
        <ModuleWarnings warnings={moduleWarningsOf(state.check?.problems ?? [], modules)} />
      </div>
    </PageSection>
  );
}

/** The index of the step that failed: 0 for a module that did not load, 1 for a defective one, else none. */
function failedStepOf(state: IModuleCheckState): number {
  if (state.check?.status === "unavailable") return 0;
  if (state.check?.status === "defective") return 1;
  return STEPS.length;
}

/** Whether a step passed, failed or did not run, after the step that failed. */
function stepResultOf(
  index: number,
  failedStep: number,
): "modulesCheckPassed" | "modulesCheckFailed" | "modulesCheckSkipped" {
  if (index < failedStep) return "modulesCheckPassed";
  return index === failedStep ? "modulesCheckFailed" : "modulesCheckSkipped";
}

/** The tone of the summary. */
function toneOf(state: IModuleCheckState): "info" | "success" | "danger" {
  if (state.isChecking) return "info";
  return state.isSwitchedOn === true ? "success" : "danger";
}

/** The title of the summary. */
function titleOf(
  state: IModuleCheckState,
): "modulesCheckRunning" | "modulesCheckSwitchedOn" | "modulesCheckSwitchFailed" | "modulesCheckStaysOff" {
  if (state.isChecking) return "modulesCheckRunning";
  if (state.isSwitchedOn === true) return "modulesCheckSwitchedOn";
  return state.check?.status === "passed" ? "modulesCheckSwitchFailed" : "modulesCheckStaysOff";
}
