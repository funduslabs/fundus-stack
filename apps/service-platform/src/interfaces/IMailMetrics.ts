import type { ITelemetry } from "@fundusstack/server-sdk/http";

/** The instruments of the mail worker (`useMailMetrics`). */
export interface IMailMetrics {
  /** Mails that left the queue, by `kind` and `outcome`. */
  readonly outcomes: ReturnType<ITelemetry["meter"]["createCounter"]>;
  /** Attempts that did not hand a mail over and will be repeated, by `kind` and `error.type`. */
  readonly failedAttempts: ReturnType<ITelemetry["meter"]["createCounter"]>;
  /** Seconds from writing a mail to handing it over, by `kind`. */
  readonly handoverDuration: ReturnType<ITelemetry["meter"]["createHistogram"]>;
}
