import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";

/** Props of `AccessSection`: the user, team or service account whose access it shows. */
export interface IAccessSectionProps {
  /** The user, team or service account. */
  readonly subject: IPrincipalReference;
  /** Its name, for the titles and empty states. */
  readonly subjectName: string;
}
