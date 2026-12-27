import type { IServerApplication } from "./IServerApplication.ts";

/**
 * The part of the application context the request fields, the error
 * handler and `Idempotency-Key` read: the service logger, the `server`
 * settings, the idempotency store and the telemetry.
 */
export type IHttpApplication = Pick<
  IServerApplication,
  "logger" | "server" | "idempotencyStore" | "telemetry"
>;
