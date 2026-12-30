import { useUsageFlow } from "@fundusstack/module-sdk";
import { useState } from "react";
import type { IServiceAccountDraft } from "../interfaces/IServiceAccountDraft.ts";
import type { IServiceAccountForm } from "../interfaces/IServiceAccountForm.ts";
import { useCreateServiceAccount } from "./useCreateServiceAccount.ts";

/**
 * The form that creates a service account: name, description, owner, an
 * optional expiry, roles and permissions.
 *
 * @param isOpen Whether the form is open.
 * @param onCreated Runs once the account is created, before it opens.
 * @returns The form.
 */
export function useServiceAccountForm(isOpen: boolean, onCreated: () => void): IServiceAccountForm {
  const [draft, setDraft] = useState<IServiceAccountDraft>({
    name: "",
    description: "",
    ownerId: null,
    expiresOn: "",
    roleIds: [],
    permissionIds: [],
  });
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
    create,
    handleNameChange: (event) => change({ name: event.target.value }),
    handleDescriptionChange: (event) => change({ description: event.target.value }),
    handleOwnerChange: (owner) => change({ ownerId: owner }),
    handleExpiresOnChange: (expiresOn) => change({ expiresOn }),
    handleRolesChange: (roleIds) => change({ roleIds }),
    handlePermissionsChange: (permissionIds) => change({ permissionIds }),
    handleSubmit: (event) => {
      event.preventDefault();
      if (draft.name.trim() === "" || draft.ownerId === null || create.isPending) return;
      create.mutate({ draft, idempotencyKey });
    },
  };
}
