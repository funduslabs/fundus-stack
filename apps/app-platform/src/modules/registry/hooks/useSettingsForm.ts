import { toast } from "@fundusstack/module-sdk/components";
import type { FormEvent } from "react";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";
import type { ICustomerServiceSettingsForm } from "../interfaces/ICustomerServiceSettingsForm.ts";
import { changesOf } from "../services/changesOf.ts";
import { draftErrorsOf } from "../services/draftErrorsOf.ts";
import { hasFieldErrors } from "../services/hasFieldErrors.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useServiceFormState } from "./useServiceFormState.ts";
import { useUpdateCustomerService } from "./useUpdateCustomerService.ts";

/**
 * The form that changes the name, URL and certificate authority of a
 * customer service with the `etag` it was read with. A `412` says that
 * someone else changed it; the page then shows the current state.
 *
 * @param props The service as read.
 * @returns The state of the form.
 */
export function useSettingsForm({ service }: ICustomerServiceProps): ICustomerServiceSettingsForm {
  const t = useRegistryText();
  const update = useUpdateCustomerService();
  const { showErrors, refuse, ...state } = useServiceFormState(service);
  const changes = changesOf(service, state.draft);
  const isChanged = Object.keys(changes).length > 0;
  const save = async (): Promise<boolean> => {
    const found = draftErrorsOf(state.draft, false, t);
    showErrors(found);
    if (hasFieldErrors(found) || update.isPending || !isChanged) return false;
    return update.mutateAsync({ id: service.id, changes: { etag: service.etag, ...changes } }).then(
      () => {
        toast(t.fixed("saved"), { variant: "success" });
        return true;
      },
      (error: Error) => {
        refuse(error);
        return false;
      },
    );
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    void save();
  };
  return { ...state, isChanged, isPending: update.isPending, save, handleSubmit };
}
