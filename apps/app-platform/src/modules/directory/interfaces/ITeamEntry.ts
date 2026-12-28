import type { IPanelEntryProps } from "../../../interfaces/IPanelEntryProps.ts";

/** Something a team has, in the panel of a tag. */
export interface ITeamEntry extends IPanelEntryProps {
  /** The id of the resource. */
  readonly id: string;
}
