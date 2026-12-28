import type { ComponentType, ReactNode } from "react";
import type { IRowAction } from "./IRowAction.ts";

/** Props of the items of a row's menu, the same for its button and a right click. */
export interface IRowActionItemsProps {
  /** The actions, in this order. */
  readonly actions: readonly IRowAction[];
  /** Called with the action the user chose, while the menu closes. */
  readonly onChoose: (action: IRowAction) => void;
  /** The item of the menu the actions are shown in. */
  readonly item: ComponentType<{
    readonly variant?: "default" | "danger";
    readonly disabled?: boolean;
    readonly onSelect?: (event: Event) => void;
    readonly children?: ReactNode;
  }>;
  /** The line of that menu. */
  readonly separator: ComponentType;
}
