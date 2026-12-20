import { useRef, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ICustomerModuleDraft } from "../interfaces/ICustomerModuleDraft.ts";
import type { ICustomerModuleFieldErrors } from "../interfaces/ICustomerModuleFieldErrors.ts";
import type { IModuleFormState } from "../interfaces/IModuleFormState.ts";
import { hasModuleFieldErrors } from "../services/hasModuleFieldErrors.ts";
import { moduleDraftErrorsOf } from "../services/moduleDraftErrorsOf.ts";
import { moduleFailureOf } from "../services/moduleFailureOf.ts";
import { moduleFieldErrorsOf } from "../services/moduleFieldErrorsOf.ts";
import { useFocusFirstError } from "./useFocusFirstError.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The state the forms of a customer module share: the form as typed, its
 * errors (focus moves to the first), a failure that is no field's (a `412`
 * says that someone changed the module meanwhile) and whether the risk of
 * the module waits for a confirmation.
 *
 * @param initial The form before anything is typed.
 * @returns The state.
 */
export function useModuleFormState(initial: () => ICustomerModuleDraft): IModuleFormState {
  const t = useRegistryText();
  const { i18n } = useHost();
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<ICustomerModuleFieldErrors>({});
  const [failure, setFailure] = useState<string>();
  const [isConfirmingRisk, setIsConfirmingRisk] = useState(false);
  useFocusFirstError(form, errors);
  const check = (isNew: boolean): boolean => {
    const found = moduleDraftErrorsOf(draft, isNew, t);
    setErrors(found);
    setFailure(undefined);
    return !hasModuleFieldErrors(found);
  };
  const refuse = (error: Error): void => {
    setIsConfirmingRisk(false);
    const fields = moduleFieldErrorsOf(error, t);
    setErrors(fields ?? {});
    setFailure(fields === undefined ? moduleFailureOf(error, t, i18n) : undefined);
  };
  const resetTo = (next: ICustomerModuleDraft): void => {
    setDraft(next);
    setErrors({});
    setFailure(undefined);
    setIsConfirmingRisk(false);
  };
  return {
    form,
    draft,
    setDraft,
    errors,
    failure,
    isConfirmingRisk,
    setIsConfirmingRisk,
    check,
    refuse,
    resetTo,
  };
}
