import type { ReactNode } from "react";
import type { ITeamChoiceFieldProps } from "./ITeamChoiceFieldProps.ts";

/** Props of `TeamMembersField`. */
export interface ITeamMembersFieldProps extends ITeamChoiceFieldProps {
  /** The explanation below the label. */
  readonly description?: ReactNode;
  /** Who is a member already and cannot be chosen, by `principalKey`. */
  readonly excluded?: ReadonlySet<string>;
  /** Where the suggestions open; below the field by default. */
  readonly popupSide?: "top" | "bottom";
}
