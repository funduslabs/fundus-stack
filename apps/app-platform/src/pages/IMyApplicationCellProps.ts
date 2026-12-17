import type { IAuthorizedApplication } from "./IAuthorizedApplication.ts";

/** Props of `MyApplicationName` and `MyApplicationAccess`. */
export interface IMyApplicationCellProps {
  /** What the user allowed the application. */
  readonly attributes: IAuthorizedApplication["attributes"];
}
