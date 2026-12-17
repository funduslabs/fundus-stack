import type { UseMutationResult } from "@tanstack/react-query";
import type { ChangeEvent, FormEvent, RefObject } from "react";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";

/** The dialog that invites a user, with its address and the invitation. */
export interface IInviteUserForm {
  /** Whether the dialog is open. */
  readonly isOpen: boolean;
  /** The address as typed. */
  readonly email: string;
  /** The address field, focused when the platform refuses the address. */
  readonly input: RefObject<HTMLInputElement | null>;
  /** The invitation (`POST /organization/invitations`). */
  readonly invite: UseMutationResult<IReadDocument<unknown> | undefined, Error, string>;
  /** Opens or closes the dialog, unless an invitation waits for the platform. */
  readonly handleOpenChange: (isOpen: boolean) => void;
  /** Takes the address from its field. */
  readonly handleEmailChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Sends the invitation. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Closes the dialog. */
  readonly handleCancel: () => void;
}
