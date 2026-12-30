import { useUsageFlow } from "@fundusstack/module-sdk";
import type { FormEvent } from "react";
import { EMPTY_MODULE_DRAFT } from "../constants/EMPTY_MODULE_DRAFT.ts";
import type { ICustomerModuleForm } from "../interfaces/ICustomerModuleForm.ts";
import { checkArgsOf } from "../services/checkArgsOf.ts";
import { toCreateModuleInput } from "../services/toCreateModuleInput.ts";
import { useCheckCustomerModule } from "./useCheckCustomerModule.ts";
import { useModuleFormState } from "./useModuleFormState.ts";
import { useRegisterCustomerModule } from "./useRegisterCustomerModule.ts";

/**
 * The form that registers a customer module: checks what it can, asks to
 * confirm the risk of the module (note "Module federation", Trust) and only
 * then sends; shows the platform's refusals at their fields. The module is
 * registered switched off, then the host's checks run in this browser and
 * switch it on once it passed (`useCheckCustomerModule`).
 *
 * @param isOpen Whether the form is open.
 * @param onRegistered Called with the id of the registered module.
 * @returns The state of the form.
 */
export function useRegisterModuleForm(
  isOpen: boolean,
  onRegistered: (id: string) => void,
): ICustomerModuleForm {
  const flow = useUsageFlow({ flow: "register_customer_module", isOpen });
  const register = useRegisterCustomerModule(flow);
  const checkAndSwitchOn = useCheckCustomerModule();
  const state = useModuleFormState(() => EMPTY_MODULE_DRAFT, true);
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!state.check()) flow.fail();
    else if (!register.isPending) state.setIsConfirmingRisk(true);
  };
  const confirmRisk = (): void =>
    register.mutate(toCreateModuleInput(state.draft), {
      onSuccess: (created) => {
        void checkAndSwitchOn(checkArgsOf(created));
        onRegistered(created.id);
      },
      onError: state.refuse,
    });
  return {
    ...state,
    isPending: register.isPending,
    handleChange: state.setDraft,
    handleSubmit,
    confirmRisk,
    cancelRisk: () => state.setIsConfirmingRisk(false),
    reset: () => state.resetTo(EMPTY_MODULE_DRAFT),
  };
}
