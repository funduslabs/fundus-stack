import type { z } from "zod";
import type { endedDemoSchema } from "../schemas/endedDemoSchema.ts";

/** What the page at the address of an ended demo shows (`endedDemoSchema`). */
export interface IEndedDemo extends Readonly<z.infer<typeof endedDemoSchema>> {}
