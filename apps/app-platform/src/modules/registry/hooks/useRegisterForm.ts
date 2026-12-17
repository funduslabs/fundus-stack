import { type FormEvent, useRef, useState } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../providers/HostProvider.tsx";
import { EMPTY_DRAFT } from "../constants/EMPTY_DRAFT.ts";
import type { ICustomerServiceFieldErrors } from "../interfaces/ICustomerServiceFieldErrors.ts";
import type { ICustomerServiceForm } from "../interfaces/ICustomerServiceForm.ts";
import { draftErrorsOf } from "../services/draftErrorsOf.ts";
import { fieldErrorsOf } from "../services/fieldErrorsOf.ts";
import { hasFieldErrors } from "../services/hasFieldErrors.ts";
import { toCreateInput } from "../services/toCreateInput.ts";
import { useFocusFirstError } from "./useFocusFirstError.ts";
import { useRegisterCustomerService } from "./useRegisterCustomerService.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The form that registers a customer service: checks what it can before it
 * sends, and shows the platform's refusals at their fields.
 *
 * @param onRegistered Called with the id of the registered service.
 * @returns The state of the form.
 */
export function useRegisterForm(onRegistered: (id: string) => void): ICustomerServiceForm {
  const t = useRegistryText();
  const { i18n } = useHost();
  const register = useRegisterCustomerService();
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [errors, setErrors] = useState<ICustomerServiceFieldErrors>({});
  const [failure, setFailure] = useState<string>();
  useFocusFirstError(form, errors);
  const reset = (): void => {
    setDraft(EMPTY_DRAFT);
    setErrors({});
    setFailure(undefined);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const found = draftErrorsOf(draft, true, t);
    setErrors(found);
    setFailure(undefined);
    if (hasFieldErrors(found) || register.isPending) return;
    register.mutate(toCreateInput(draft), {
      onSuccess: (created) => onRegistered(created.id),
      onError: (error) => {
        const fields = fieldErrorsOf(error, t);
        if (fields === undefined) setFailure(errorText(i18n, error));
        else setErrors(fields);
      },
    });
  };
  return {
    form,
    draft,
    errors,
    failure,
    isPending: register.isPending,
    handleChange: setDraft,
    handleSubmit,
    reset,
  };
}
