import type { IFolderGrant } from "./IFolderGrant.ts";
import type { IFolderResource } from "./IFolderResource.ts";

/** Props of `GiveAccessDialog` and its form. */
export interface IGiveAccessDialogProps {
  /** The folder. */
  readonly folder: IFolderResource;
  /** The rights on it. */
  readonly grants: readonly IFolderGrant[];
  /** Whether the dialog is shown. */
  readonly isShown: boolean;
  /** Called when the dialog opens or closes. */
  readonly onOpenChange: (isShown: boolean) => void;
}
