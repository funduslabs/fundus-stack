import type { JSX } from "react";
import { Heading } from "../../components/components/Heading.tsx";
import { Text } from "../../components/components/Text.tsx";
import type { IAssignmentHeaderProps } from "../interfaces/IAssignmentHeaderProps.ts";

/**
 * The heading of an `AssignmentEditor` with its description and buttons.
 *
 * @param props See {@link IAssignmentHeaderProps}.
 * @returns The header.
 */
export function AssignmentHeader({
  title,
  level,
  description,
  actions,
}: IAssignmentHeaderProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="flex min-w-0 flex-col gap-1">
        <Heading level={level} size="sm">
          {title}
        </Heading>
        {description && (
          <Text tone="muted" className="max-w-2xl">
            {description}
          </Text>
        )}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}
