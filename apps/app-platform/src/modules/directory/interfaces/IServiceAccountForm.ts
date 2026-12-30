import type { UseMutationResult } from "@tanstack/react-query";
import type { ChangeEvent, FormEvent } from "react";
import type { ICreatedServiceAccount } from "./ICreatedServiceAccount.ts";
import type { INewServiceAccountRequest } from "./INewServiceAccountRequest.ts";
import type { IServiceAccountDraft } from "./IServiceAccountDraft.ts";

/** The form that creates a service account. */
export interface IServiceAccountForm {
  /** The form as filled in. */
  readonly draft: IServiceAccountDraft;
  /** The creation. */
  readonly create: UseMutationResult<ICreatedServiceAccount, Error, INewServiceAccountRequest>;
  /** Takes the name from its field; every change makes a new submission. */
  readonly handleNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Takes the description from its field. */
  readonly handleDescriptionChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Takes the owner picked. */
  readonly handleOwnerChange: (ownerId: string | null) => void;
  /** Takes the last day picked, `YYYY-MM-DD`, or empty for none. */
  readonly handleExpiresOnChange: (expiresOn: string) => void;
  /** Takes the ids of the roles picked. */
  readonly handleRolesChange: (roleIds: readonly string[]) => void;
  /** Takes the ids of the permissions picked. */
  readonly handlePermissionsChange: (permissionIds: readonly string[]) => void;
  /** Creates the account. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
