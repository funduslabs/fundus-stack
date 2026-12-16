import type { IAuditEvent } from "./IAuditEvent.ts";

/** Props of {@link AuditActorCell}. */
export interface IAuditActorCellProps {
  /** The event. */
  readonly event: IAuditEvent;
}
