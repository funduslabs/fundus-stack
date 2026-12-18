import type { Resource } from "@opentelemetry/resources";
import type { OtlpConfig } from "./OtlpConfig.ts";

/**
 * What the tracer and meter providers are created from.
 */
export interface ProviderInput {
  /** `service.name` and `service.version` of the service. */
  readonly resource: Resource;
  /** The OTLP export, when configured. */
  readonly otlp: OtlpConfig | undefined;
}
