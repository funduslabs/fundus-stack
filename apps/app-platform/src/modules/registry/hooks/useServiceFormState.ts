import type { IVersionedCustomerService } from "@fundusstack/platform-sdk";
import { useRef, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ICustomerServiceFieldErrors } from "../interfaces/ICustomerServiceFieldErrors.ts";
import type { IServiceFormState } from "../interfaces/IServiceFormState.ts";
import { draftErrorsOf } from "../services/draftErrorsOf.ts";
import { draftOf } from "../services/draftOf.ts";
import { saveFailureOf } from "../services/saveFailureOf.ts";
import { useFocusFirstError } from "./useFocusFirstError.ts";
import { useOnNewVersion } from "./useOnNewVersion.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The settings form of a customer service as typed, its errors (focus moves
 * to the first) and a failure that is no field's. A new version of the
 * service starts the form again.
 *
 * @param service The service as read.
 * @returns The state.
 */
export function useServiceFormState(service: IVersionedCustomerService): IServiceFormState {
  const t = useRegistryText();
  const { i18n } = useHost();
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(() => draftOf(service));
  const [errors, setErrors] = useState<ICustomerServiceFieldErrors>({});
  const [failure, setFailure] = useState<string>();
  useFocusFirstError(form, errors);
  // Keeps the failure: it says that someone else made the new version.
  useOnNewVersion(service.etag, () => setDraft(draftOf(service)));
  const forgetRefusal = (): void => {
    setErrors({});
    setFailure(undefined);
  };
  const refuse = (error: Error): void => {
    const { fields, failure: text } = saveFailureOf(error, t, i18n);
    setErrors(fields ?? {});
    setFailure(text);
  };
  const reset = (): void => {
    setDraft(draftOf(service));
    forgetRefusal();
  };
  const problems = draftErrorsOf(draft, false, t);
  return { form, draft, problems, errors, failure, handleChange: setDraft, forgetRefusal, refuse, reset };
}
