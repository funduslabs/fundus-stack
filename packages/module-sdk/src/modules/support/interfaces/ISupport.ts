import type { ISupportRequest } from "../../../interfaces/ISupportRequest.ts";

/** The help of the installation, however it is given. */
export interface ISupport {
  /** Whether the installation offers help; without it, show no text that promises it. */
  readonly isAvailable: boolean;
  /** Opens the help, with what the request starts with; does nothing while there is none. */
  readonly open: (request?: ISupportRequest) => void;
}
