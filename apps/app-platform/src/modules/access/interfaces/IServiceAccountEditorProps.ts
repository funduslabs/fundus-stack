import type { IDirectAssignment } from "@fundusstack/platform-sdk";
import type { IServiceAccountAccessChange } from "./IServiceAccountAccessChange.ts";

/** Props of an editor of a service account's roles or permissions. */
export interface IServiceAccountEditorProps<TItem> {
  /** Every role or permission of the organisation, read so far. */
  readonly items: readonly TItem[];
  /** What the account holds directly. */
  readonly assigned: readonly IDirectAssignment[];
  /** Whether the user may give and take. */
  readonly canManage: boolean;
  /** Whether a change is being sent; the controls wait. */
  readonly isBusy: boolean;
  /** Sends a change. */
  readonly onChange: (change: IServiceAccountAccessChange) => void;
}
