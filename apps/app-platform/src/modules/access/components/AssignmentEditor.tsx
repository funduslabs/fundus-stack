import { Heading, Text } from "@fundusstack/ui";
import type { JSX } from "react";
import { AssignmentForm } from "./AssignmentForm.tsx";
import { AssignmentTable } from "./AssignmentTable.tsx";
import type { IAssignmentEditorProps } from "../interfaces/IAssignmentEditorProps.ts";

/**
 * The roles or permissions given to a principal directly, with a picker to
 * add one and a button to take each away. Used for service accounts; the
 * screens of users and teams can use it as well.
 *
 * @param props The items, the options, the texts and the changes.
 * @returns The editor.
 */
export function AssignmentEditor({
  items,
  options,
  canManage,
  isBusy,
  labels,
  onAdd,
  onRemove,
}: IAssignmentEditorProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <Heading level={3} size="sm">
        {labels.title}
      </Heading>
      {items.length === 0 ? (
        <Text tone="muted">{labels.empty}</Text>
      ) : (
        <AssignmentTable
          items={items}
          canManage={canManage}
          isBusy={isBusy}
          labels={labels}
          onRemove={onRemove}
        />
      )}
      {canManage && <AssignmentForm options={options} isBusy={isBusy} labels={labels} onAdd={onAdd} />}
    </div>
  );
}
