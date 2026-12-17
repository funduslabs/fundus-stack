import type { UseMutationResult } from "@tanstack/react-query";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { IUserActionsProps } from "./IUserActionsProps.ts";
import type { IUserStatusChange } from "./IUserStatusChange.ts";

/** Props of `UserStatusButton`. */
export interface IUserStatusButtonProps extends Pick<IUserActionsProps, "document" | "name" | "isSelf"> {
  /** Whether a change of the user waits for the platform. */
  readonly isBusy: boolean;
  /** Deactivates or reactivates the user. */
  readonly setStatus: UseMutationResult<IReadDocument<unknown> | undefined, Error, IUserStatusChange>;
}
