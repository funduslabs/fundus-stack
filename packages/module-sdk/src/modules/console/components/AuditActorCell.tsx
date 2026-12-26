import { Bot } from "lucide-react";
import type { JSX } from "react";
import { Avatar } from "../../components/components/Avatar.tsx";
import type { IAuditActorCellProps } from "../interfaces/IAuditActorCellProps.ts";

/**
 * The member or agent that caused an event in the example console's audit log.
 *
 * @param props See {@link IAuditActorCellProps}.
 * @returns A robot for an agent or an avatar for a member, next to the name.
 */
export function AuditActorCell({ event }: IAuditActorCellProps): JSX.Element {
  return (
    <span className="flex items-center gap-2">
      {event.actorKind === "agent" ? (
        <span className="grid size-5 place-items-center rounded-full bg-surface-sunken text-fg-muted shadow-[inset_0_0_0_1px_var(--color-border)]">
          <Bot className="size-3" aria-hidden="true" />
        </span>
      ) : (
        <Avatar name={event.actor} size="sm" />
      )}
      {event.actor}
    </span>
  );
}
