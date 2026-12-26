import type { ISidebarGroupProps } from "./ISidebarGroupProps.ts";

/** Props of the label row of a `SidebarGroup`. */
export interface ISidebarGroupLabelProps extends Pick<ISidebarGroupProps, "label" | "actions"> {
  /** The id of the label. */
  readonly labelId: string;
}
