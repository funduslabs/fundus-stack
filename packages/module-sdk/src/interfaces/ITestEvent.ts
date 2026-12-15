import type { IServerEventEnvelope } from "./IServerEventEnvelope.ts";

/** A server event to emit; everything but `type` is filled in for the test tenant. */
export type ITestEvent = Partial<IServerEventEnvelope> & Pick<IServerEventEnvelope, "type">;
