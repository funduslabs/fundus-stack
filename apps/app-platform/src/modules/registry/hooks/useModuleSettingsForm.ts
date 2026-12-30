import type { FormEvent } from "react";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";
import type { ICustomerModuleForm } from "../interfaces/ICustomerModuleForm.ts";
import { moduleChangesOf } from "../services/moduleChangesOf.ts";
import { moduleDraftOf } from "../services/moduleDraftOf.ts";
import { useModuleFormState } from "./useModuleFormState.ts";
import { useModuleSaves } from "./useModuleSaves.ts";
import { useOnNewVersion } from "./useOnNewVersion.ts";

/**
 * The form that changes the name, description and URL of a customer module
 * with the `etag` it was read with. A new URL asks to confirm the risk of
 * the module first (note "Module federation", Trust), saves it switched off
 * and switches it on once its checks passed in this browser. A `412` says that
 * someone else changed it; the form then shows the current state. Saving
 * without a change only closes the form.
 *
 * @param props The module as read.
 * @param onDone Closes the form.
 * @returns The state of the form.
 */
export function useModuleSettingsForm(
  { module }: ICustomerModuleProps,
  onDone: () => void,
): ICustomerModuleForm {
  const state = useModuleFormState(() => moduleDraftOf(module), false);
  const changes = moduleChangesOf(module, state.draft);
  const { isPending, saveDetails, saveUrl } = useModuleSaves(module, changes, {
    onSaved: onDone,
    onRefused: state.refuse,
  });
  // Keeps the failure: it says that someone else made the new version.
  useOnNewVersion(module.etag, () => {
    state.setDraft(moduleDraftOf(module));
    state.setIsConfirmingRisk(false);
  });
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!state.check() || isPending) return;
    if (Object.keys(changes).length === 0) onDone();
    else if (changes.url === undefined) saveDetails();
    else state.setIsConfirmingRisk(true);
  };
  return {
    ...state,
    isPending,
    handleChange: state.setDraft,
    handleSubmit,
    confirmRisk: saveUrl,
    cancelRisk: () => state.setIsConfirmingRisk(false),
    reset: () => state.resetTo(moduleDraftOf(module)),
  };
}
