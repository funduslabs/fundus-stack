import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { UseMutationResult } from "@tanstack/react-query";
import type { MouseEvent, RefObject } from "react";
import type { IReturnFocus } from "../../../interfaces/IReturnFocus.ts";
import type { IServiceAccountConfirmation } from "./IServiceAccountConfirmation.ts";
import type { IServiceAccountUpdateArgs } from "./IServiceAccountUpdateArgs.ts";

/** The changes of a service account's page and the question before suspending or deleting. */
export interface IServiceAccountActions {
  /** What the page asks to confirm. */
  readonly confirming: IServiceAccountConfirmation;
  /** "Suspend" or "Reactivate", whichever is shown, for focus after the question. */
  readonly statusButton: RefObject<HTMLButtonElement | null>;
  /** Puts focus back on the button that asked. */
  readonly returnFocus: IReturnFocus;
  /** Suspends or reactivates the account. */
  readonly update: UseMutationResult<IServiceAccount, Error, IServiceAccountUpdateArgs>;
  /** Deletes the account. */
  readonly remove: UseMutationResult<void, Error, IServiceAccount>;
  /** Asks before suspending. */
  readonly handleSuspend: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Reactivates the account. */
  readonly handleReactivate: () => void;
  /** Asks before deleting. */
  readonly handleDelete: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Closes the question. */
  readonly handleOpenChange: (open: boolean) => void;
  /** Suspends the account; the question stays open until the platform answered. */
  readonly handleSuspendConfirm: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Deletes the account; the question closes at once. */
  readonly handleDeleteConfirm: () => void;
}
