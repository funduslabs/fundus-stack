import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import type { IAccessKind } from "./IAccessKind.ts";

/** Props of `AssignAccessDialog` and `AssignAccessForm`. */
export interface IAssignAccessDialogProps {
  /** The user, team or service account. */
  readonly subject: IPrincipalReference;
  /** The subject's name, for the title. */
  readonly subjectName: string;
  /** Whether roles or permissions are given. */
  readonly kind: IAccessKind;
  /** What the subject holds directly already; shown checked and locked. */
  readonly assigned: ReadonlySet<string>;
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Opens or closes the dialog. */
  readonly onOpenChange: (open: boolean) => void;
}
