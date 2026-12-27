import type { z } from "zod";
import type { wayOutCallerSchema } from "../schemas/wayOutCallerSchema.ts";

/** Who calls the way out, as `service-platform` says (`wayOutCallerSchema`). */
export interface IWayOutCaller extends Readonly<z.infer<typeof wayOutCallerSchema>> {}
