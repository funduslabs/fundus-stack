import type { ChildProcess } from "node:child_process";

/**
 * What `probeLiveness` checks.
 */
export interface LivenessProbeInput {
  /** The service process. */
  readonly child: ChildProcess;
  /** Its port on 127.0.0.1. */
  readonly port: number;
  /** Whether it serves HTTPS; its certificate is not checked, as only the process the test started is probed. */
  readonly isTls?: boolean;
}
