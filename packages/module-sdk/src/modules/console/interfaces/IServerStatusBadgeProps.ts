import type { IServerStatus } from "./IServerStatus.ts";

/** Props of {@link ServerStatusBadge}. */
export interface IServerStatusBadgeProps {
  /** The server's status. */
  readonly status: IServerStatus;
  /** Classes added to the badge. */
  readonly className?: string;
}
