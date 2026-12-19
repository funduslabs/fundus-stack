import type { z } from "zod";
import type { actorDelegateSchema } from "../schemas/actorDelegateSchema.ts";

/** Who acted for the actor, like `act` in the JWT (RFC 8693) (`actorDelegateSchema`). */
export interface IActorDelegate extends Readonly<z.infer<typeof actorDelegateSchema>> {}
