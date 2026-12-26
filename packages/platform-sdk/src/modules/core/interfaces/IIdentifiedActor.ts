import type { z } from "zod";
import type { identifiedActorSchema } from "../schemas/identifiedActorSchema.ts";

/** An actor with an id of its own: everyone but `system` (`identifiedActorSchema`). */
export interface IIdentifiedActor extends Readonly<z.infer<typeof identifiedActorSchema>> {}
