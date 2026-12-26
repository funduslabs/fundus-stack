import type { z } from "zod";
import type { systemActorSchema } from "../schemas/systemActorSchema.ts";

/** The service itself, without a caller (`systemActorSchema`). */
export interface ISystemActor extends Readonly<z.infer<typeof systemActorSchema>> {
  /** Never set; it lets code read `actor.id` of any actor. */
  readonly id?: never;
}
