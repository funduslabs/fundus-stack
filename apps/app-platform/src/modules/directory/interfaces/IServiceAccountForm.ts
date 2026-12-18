import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { UseMutationResult } from "@tanstack/react-query";
import type { ChangeEvent, FormEvent } from "react";
import type { INewServiceAccountRequest } from "./INewServiceAccountRequest.ts";
import type { IServiceAccountDraft } from "./IServiceAccountDraft.ts";

/** The form that creates a service account. */
export interface IServiceAccountForm {
  /** The form as filled in. */
  readonly draft: IServiceAccountDraft;
  /** Whether the expiry is no day. */
  readonly isBadDate: boolean;
  /** The creation. */
  readonly create: UseMutationResult<IServiceAccount, Error, INewServiceAccountRequest>;
  /** Takes the name from its field; every change makes a new submission. */
  readonly handleNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Takes the description from its field. */
  readonly handleDescriptionChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Takes the owner picked. */
  readonly handleOwnerChange: (ownerId: string | null) => void;
  /** Takes the expiry from its field. */
  readonly handleExpiresOnChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Creates the account, unless the expiry is no day. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
