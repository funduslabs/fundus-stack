import { toast } from "@fundusstack/module-sdk/components";
import { type FormEvent, useRef, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ICustomerServiceFieldErrors } from "../interfaces/ICustomerServiceFieldErrors.ts";
import type { ICustomerServiceForm } from "../interfaces/ICustomerServiceForm.ts";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";
import { changesOf } from "../services/changesOf.ts";
import { draftErrorsOf } from "../services/draftErrorsOf.ts";
import { draftOf } from "../services/draftOf.ts";
import { saveFailureOf } from "../services/saveFailureOf.ts";
import { hasFieldErrors } from "../services/hasFieldErrors.ts";
import { useFocusFirstError } from "./useFocusFirstError.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useUpdateCustomerService } from "./useUpdateCustomerService.ts";

/**
 * The form that changes the name, URL and certificate authority of a
 * customer service with the `etag` it was read with. A `412` says that
 * someone else changed it; the page then shows the current state.
 *
 * @param props The service as read.
 * @returns The state of the form.
 */
export function useSettingsForm({ service }: ICustomerServiceProps): ICustomerServiceForm {
  const t = useRegistryText();
  const { i18n } = useHost();
  const update = useUpdateCustomerService();
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(() => draftOf(service));
  const [errors, setErrors] = useState<ICustomerServiceFieldErrors>({});
  const [failure, setFailure] = useState<string>();
  useFocusFirstError(form, errors);
  const reset = (): void => setDraft(draftOf(service));
  const handleError = (error: Error): void => {
    const { fields, failure: text } = saveFailureOf(error, t, i18n);
    setErrors(fields ?? {});
    setFailure(text);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const found = draftErrorsOf(draft, false, t);
    setErrors(found);
    setFailure(undefined);
    const changes = changesOf(service, draft);
    if (hasFieldErrors(found) || update.isPending || Object.keys(changes).length === 0) return;
    update.mutate(
      { id: service.id, changes: { etag: service.etag, ...changes } },
      // The page renders the settings anew for the saved service's etag.
      { onSuccess: () => toast(t("saved"), { variant: "success" }), onError: handleError },
    );
  };
  const isPending = update.isPending;
  return { form, draft, errors, failure, isPending, handleChange: setDraft, handleSubmit, reset };
}
