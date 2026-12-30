import { toast } from "@fundusstack/module-sdk/components";
import type { FormEvent } from "react";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";
import type { ICustomerServiceForm } from "../interfaces/ICustomerServiceForm.ts";
import { changesOf } from "../services/changesOf.ts";
import { hasFieldErrors } from "../services/hasFieldErrors.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useServiceFormState } from "./useServiceFormState.ts";
import { useUpdateCustomerService } from "./useUpdateCustomerService.ts";

/**
 * The form that changes the name, URL and certificate authority of a
 * customer service with the `etag` it was read with. A `412` says that
 * someone else changed it; the form then shows the current state. Saving
 * without a change only closes the form.
 *
 * @param props The service as read.
 * @param onDone Closes the form.
 * @returns The state of the form.
 */
export function useSettingsForm(
  { service }: ICustomerServiceProps,
  onDone: () => void,
): ICustomerServiceForm {
  const t = useRegistryText();
  const update = useUpdateCustomerService();
  const { forgetRefusal, refuse, ...state } = useServiceFormState(service);
  const changes = changesOf(service, state.draft);
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    forgetRefusal();
    if (hasFieldErrors(state.problems) || update.isPending) return;
    if (Object.keys(changes).length === 0) return onDone();
    const onSuccess = (): void => {
      toast(t.fixed("saved"), { variant: "success" });
      onDone();
    };
    update.mutate(
      { id: service.id, changes: { etag: service.etag, ...changes } },
      { onSuccess, onError: refuse },
    );
  };
  return { ...state, isPending: update.isPending, handleSubmit };
}
