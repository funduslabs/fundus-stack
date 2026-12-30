import { useRef, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ICustomerModuleDraft } from "../interfaces/ICustomerModuleDraft.ts";
import type { IModuleFormState } from "../interfaces/IModuleFormState.ts";
import { hasModuleFieldErrors } from "../services/hasModuleFieldErrors.ts";
import { moduleDraftErrorsOf } from "../services/moduleDraftErrorsOf.ts";
import { moduleFailureOf } from "../services/moduleFailureOf.ts";
import { moduleFieldErrorsOf } from "../services/moduleFieldErrorsOf.ts";
import { useFocusFirstError } from "./useFocusFirstError.ts";
import { useRegistryText } from "./useRegistryText.ts";

/** Why the platform refused the module last: errors by field, or a failure that is no field's. */
type IRefusal = Pick<IModuleFormState, "errors" | "failure">;

const NO_REFUSAL = { errors: {}, failure: undefined } as const;

/**
 * The state the forms of a customer module share: the form as typed, its
 * errors (focus moves to the first), a failure that is no field's (a `412`
 * says that someone changed the module meanwhile) and whether the risk of
 * the module waits for a confirmation.
 *
 * @param initial The form before anything is typed.
 * @param isNew Whether the module is registered now, so its slug is checked.
 * @returns The state.
 */
export function useModuleFormState(initial: () => ICustomerModuleDraft, isNew: boolean): IModuleFormState {
  const t = useRegistryText();
  const { i18n } = useHost();
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(initial);
  const problems = moduleDraftErrorsOf(draft, isNew, t);
  const [refusal, setRefusal] = useState<IRefusal>(NO_REFUSAL);
  const [isConfirmingRisk, setIsConfirmingRisk] = useState(false);
  useFocusFirstError(form, refusal.errors);
  const check = (): boolean => {
    setRefusal(NO_REFUSAL);
    return !hasModuleFieldErrors(problems);
  };
  const refuse = (error: Error): void => {
    setIsConfirmingRisk(false);
    const fields = moduleFieldErrorsOf(error, t);
    setRefusal({
      errors: fields ?? {},
      failure: fields === undefined ? moduleFailureOf(error, t, i18n) : undefined,
    });
  };
  const resetTo = (next: ICustomerModuleDraft): void => {
    setDraft(next);
    setRefusal(NO_REFUSAL);
    setIsConfirmingRisk(false);
  };
  return {
    form,
    draft,
    setDraft,
    problems,
    ...refusal,
    isConfirmingRisk,
    setIsConfirmingRisk,
    check,
    refuse,
    resetTo,
  };
}
