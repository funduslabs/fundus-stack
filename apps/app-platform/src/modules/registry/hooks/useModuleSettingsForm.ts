import { toast } from "@fundusstack/module-sdk/components";
import type { FormEvent } from "react";
import type { ICustomerModuleForm } from "../interfaces/ICustomerModuleForm.ts";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";
import { checkArgsOf } from "../services/checkArgsOf.ts";
import { moduleChangesOf } from "../services/moduleChangesOf.ts";
import { useCheckCustomerModule } from "./useCheckCustomerModule.ts";
import { moduleDraftOf } from "../services/moduleDraftOf.ts";
import { useModuleFormState } from "./useModuleFormState.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useUpdateCustomerModule } from "./useUpdateCustomerModule.ts";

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
export function useModuleSettingsForm({ module }: ICustomerModuleProps): ICustomerModuleForm {
  const t = useRegistryText();
  const update = useUpdateCustomerModule();
  const state = useModuleFormState(() => moduleDraftOf(module));
  const checkAndSwitchOn = useCheckCustomerModule();
  const changes = moduleChangesOf(module, state.draft);
  const save = (): void =>
    update.mutate(
      { id: module.id, changes: { etag: module.etag, ...changes } },
      // The page renders the settings anew for the saved module's etag.
      { onSuccess: () => toast(t("saved"), { variant: "success" }), onError: state.refuse },
    );
  // A new URL switches the module off until the checks of what it serves now have passed.
  const saveUrl = (): void =>
    update.mutate(
      { id: module.id, changes: { etag: module.etag, ...changes, status: "disabled" } },
      { onSuccess: (saved) => void checkAndSwitchOn(checkArgsOf(saved)), onError: state.refuse },
    );
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!state.check(false) || update.isPending || Object.keys(changes).length === 0) return;
    if (changes.url === undefined) save();
    else state.setIsConfirmingRisk(true);
  };
  return {
    ...state,
    isPending: update.isPending,
    handleChange: state.setDraft,
    handleSubmit,
    confirmRisk: saveUrl,
    cancelRisk: () => state.setIsConfirmingRisk(false),
    reset: () => state.resetTo(moduleDraftOf(module)),
  };
}
