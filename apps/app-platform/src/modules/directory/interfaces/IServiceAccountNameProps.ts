import type { IServiceAccountProps } from "./IServiceAccountProps.ts";

/** Props of `ServiceAccountName`. */
export interface IServiceAccountNameProps extends IServiceAccountProps {
  /** The searched text, whose matches are marked in the name; empty for none. */
  readonly search: string;
}
