import { useUsageFlow } from "@fundusstack/module-sdk";
import { useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { isInvalidDate } from "../../../services/isInvalidDate.ts";
import type { IServiceAccountDraft } from "../interfaces/IServiceAccountDraft.ts";
import type { IServiceAccountForm } from "../interfaces/IServiceAccountForm.ts";
import { useCreateServiceAccount } from "./useCreateServiceAccount.ts";

/**
 * The form that creates a service account: name, description, owner (the
 * signed-in user unless another is picked) and an optional expiry.
 *
 * @param isOpen Whether the form is open.
 * @param onCreated Runs once the account is created, before it opens.
 * @returns The form.
 */
export function useServiceAccountForm(isOpen: boolean, onCreated: () => void): IServiceAccountForm {
  const { session } = useHost();
  const ownerId = session.principal.type === "user" ? session.principal.id : null;
  const [draft, setDraft] = useState<IServiceAccountDraft>({
    name: "",
    description: "",
    ownerId,
    expiresOn: "",
  });
  const [isBadDate, setIsBadDate] = useState(false);
  // One key per submission: retrying the same form after a lost answer creates one account.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const flow = useUsageFlow({ flow: "create_service_account", isOpen });
  const create = useCreateServiceAccount(onCreated, flow);
  const change = (changes: Partial<IServiceAccountDraft>): void => {
    setDraft((current) => ({ ...current, ...changes }));
    setIdempotencyKey(crypto.randomUUID());
  };
  return {
    draft,
    isBadDate,
    create,
    handleNameChange: (event) => change({ name: event.target.value }),
    handleDescriptionChange: (event) => change({ description: event.target.value }),
    handleOwnerChange: (owner) => change({ ownerId: owner }),
    handleExpiresOnChange: (event) => change({ expiresOn: event.target.value }),
    handleSubmit: (event) => {
      event.preventDefault();
      const isInvalid = isInvalidDate(draft.expiresOn);
      setIsBadDate(isInvalid);
      if (isInvalid) flow.fail();
      else create.mutate({ draft, idempotencyKey });
    },
  };
}
