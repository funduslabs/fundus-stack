import type { FormEvent } from "react";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";
import type { ICustomerModuleSettingsForm } from "../interfaces/ICustomerModuleSettingsForm.ts";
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
 * someone else changed it; the page then shows the current state.
 *
 * @param props The module as read.
 * @returns The state of the form.
 */
export function useModuleSettingsForm({ module }: ICustomerModuleProps): ICustomerModuleSettingsForm {
  const state = useModuleFormState(() => moduleDraftOf(module));
  const changes = moduleChangesOf(module, state.draft);
  const { isPending, saveDetails, saveUrl } = useModuleSaves(module, changes, state.refuse);
  const isChanged = Object.keys(changes).length > 0;
  // Keeps the failure: it says that someone else made the new version.
  useOnNewVersion(module.etag, () => {
    state.setDraft(moduleDraftOf(module));
    state.setIsConfirmingRisk(false);
  });
  const save = async (): Promise<boolean> => {
    if (!state.check(false) || isPending || !isChanged) return false;
    if (changes.url === undefined) return saveDetails();
    state.setIsConfirmingRisk(true);
    return false;
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    void save();
  };
  return {
    ...state,
    isChanged,
    isPending,
    handleChange: state.setDraft,
    save,
    handleSubmit,
    confirmRisk: saveUrl,
    cancelRisk: () => state.setIsConfirmingRisk(false),
    reset: () => state.resetTo(moduleDraftOf(module)),
  };
}
