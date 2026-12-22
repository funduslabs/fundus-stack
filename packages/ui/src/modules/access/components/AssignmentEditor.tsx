import type { JSX } from "react";
import { Heading } from "../../../components/Heading.tsx";
import { Text } from "../../../components/Text.tsx";
import type { IAssignedItem } from "../interfaces/IAssignedItem.ts";
import type { IAssignmentEditorProps } from "../interfaces/IAssignmentEditorProps.ts";
import { AssignmentForm } from "./AssignmentForm.tsx";
import { AssignmentTable } from "./AssignmentTable.tsx";

/**
 * What is given and to whom: the roles or permissions of a principal, or the
 * principals with a right on something. Each item has a button to take it
 * away; more are added with a picker (`onAdd`) or with what the product puts
 * into `actions`. Presentational: the product sends the changes.
 *
 * @param props See {@link IAssignmentEditorProps}.
 * @returns The heading, the table and the controls.
 */
export function AssignmentEditor<TItem extends IAssignedItem>(
  props: IAssignmentEditorProps<TItem>,
): JSX.Element {
  const { title, description, items, columns = [], canManage, isBusy, onRemove, onAdd } = props;
  return (
    <div data-slot="assignment-editor" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading level={props.headingLevel ?? 3} size="sm">
            {title}
          </Heading>
          {description !== undefined && <Text tone="muted">{description}</Text>}
        </div>
        {canManage && props.actions}
      </div>
      {items.length === 0 ? (
        <Text tone="muted">{props.empty}</Text>
      ) : (
        <AssignmentTable
          title={title}
          items={items}
          columns={columns}
          canManage={canManage}
          isBusy={isBusy}
          onRemove={onRemove}
        />
      )}
      {canManage && onAdd && (
        <AssignmentForm
          options={props.options ?? []}
          label={props.pickerLabel}
          placeholder={props.pickerPlaceholder}
          isBusy={isBusy}
          onAdd={onAdd}
        />
      )}
    </div>
  );
}
