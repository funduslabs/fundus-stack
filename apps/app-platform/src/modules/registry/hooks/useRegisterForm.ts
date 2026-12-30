import { useUsageFlow } from "@fundusstack/module-sdk";
import { type FormEvent, useRef, useState } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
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
 * @param isOpen Whether the form is open.
 * @param onRegistered Called with the id of the registered service.
 * @returns The state of the form.
 */
export function useRegisterForm(isOpen: boolean, onRegistered: (id: string) => void): ICustomerServiceForm {
  const t = useRegistryText();
  const { i18n } = useHost();
  const flow = useUsageFlow({ flow: "register_customer_service", isOpen });
  const register = useRegisterCustomerService(flow);
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const problems = draftErrorsOf(draft, true, t);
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
    setErrors({});
    setFailure(undefined);
    if (register.isPending) return;
    if (hasFieldErrors(problems)) return flow.fail();
    register.mutate(toCreateInput(draft), {
      onSuccess: (created) => onRegistered(created.id),
      onError: (error) => {
        const fields = fieldErrorsOf(error, t);
        if (fields === undefined) setFailure(errorText(i18n, error));
        else setErrors(fields);
      },
    });
  };
  const { isPending } = register;
  return { form, draft, problems, errors, failure, isPending, handleChange: setDraft, handleSubmit, reset };
}
