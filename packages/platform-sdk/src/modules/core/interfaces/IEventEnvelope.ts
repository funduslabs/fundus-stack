import type { z } from "zod";
import type { eventEnvelopeSchema } from "../schemas/eventEnvelopeSchema.ts";
import type { IActor } from "./IActor.ts";
import type { IEventAudience } from "./IEventAudience.ts";

/**
 * An event, as every service sends it and every webhook receives it
 * (`Webhooks and realtime`, Events). `data` carries ids, never email
 * addresses or names.
 */
export interface IEventEnvelope<TType extends string = string, TData = unknown> extends Readonly<
  Omit<z.infer<typeof eventEnvelopeSchema>, "type" | "actor" | "data" | "audience">
> {
  /** `<slug>.<resource>.<event>` of the publishing service, e.g. `platform.user.deleted`. */
  readonly type: TType;
  /** Who caused the event. */
  readonly actor: IActor;
  /** The payload of the event: ids and facts, no personal data. */
  readonly data: TData;
  /** Who should see the event in realtime; absent: nobody. */
  readonly audience?: readonly IEventAudience[];
}
