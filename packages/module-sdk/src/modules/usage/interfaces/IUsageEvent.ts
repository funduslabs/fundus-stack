import type { IUsageErrorProperties } from "./IUsageErrorProperties.ts";
import type { IUsageFlowProperties } from "./IUsageFlowProperties.ts";
import type { IUsagePage } from "./IUsagePage.ts";

/** What every usage event has. */
interface IUsageEventBase<TName extends string, TProperties> {
  /** What happened. */
  readonly name: TName;
  /** When it happened, in ISO 8601 and UTC. */
  readonly time: string;
  /** The version of the platform that reported it. */
  readonly version: string;
  /** Everything else that is known about it. */
  readonly properties: TProperties;
}

/** How long a flow took. */
interface IUsageFlowDuration {
  /** The time since the flow started, in whole milliseconds. */
  readonly duration_ms: number;
}

/** Why a flow was refused. */
interface IUsageFlowRefusal {
  /** The code of the error, never its text. */
  readonly error_code: string;
}

/** What the host and the modules report to every receiver of usage events. */
export type IUsageEvent =
  | IUsageEventBase<"page_viewed", Omit<IUsagePage, "isRecordable">>
  | IUsageEventBase<"flow_started", IUsageFlowProperties>
  | IUsageEventBase<"flow_succeeded", IUsageFlowProperties & IUsageFlowDuration>
  | IUsageEventBase<"flow_failed", IUsageFlowProperties & IUsageFlowRefusal>
  | IUsageEventBase<"flow_cancelled", IUsageFlowProperties & IUsageFlowDuration>
  | IUsageEventBase<"interface_error", IUsageErrorProperties>;
