import { Fragment, type JSX } from "react";
import type { IRowActionItemsProps } from "../interfaces/IRowActionItemsProps.ts";

/**
 * The actions of a row as items of a menu, with a line before the first dangerous one.
 *
 * @param props See {@link IRowActionItemsProps}.
 * @returns The items.
 */
export function RowActionItems({
  actions,
  onChoose,
  item: Item,
  separator: Separator,
}: IRowActionItemsProps): JSX.Element {
  const firstDanger = actions.findIndex((action) => action.variant === "danger");
  return (
    <>
      {actions.map((action, index) => (
        <Fragment key={action.id}>
          {index > 0 && index === firstDanger && <Separator />}
          <Item
            variant={action.variant ?? "default"}
            disabled={action.isDisabled ?? false}
            onSelect={() => onChoose(action)}
          >
            {action.icon}
            {action.label}
          </Item>
        </Fragment>
      ))}
    </>
  );
}
