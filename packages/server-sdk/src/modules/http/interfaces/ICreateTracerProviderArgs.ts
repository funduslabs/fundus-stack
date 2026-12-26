import type { Resource } from "@opentelemetry/resources";
import type { IOtlpConfig } from "./IOtlpConfig.ts";

/**
 * What the tracer and meter providers are created from.
 */
export interface ICreateTracerProviderArgs {
  /** `service.name` and `service.version` of the service. */
  readonly resource: Resource;
  /** The OTLP export, when configured. */
  readonly otlp: IOtlpConfig | undefined;
}
