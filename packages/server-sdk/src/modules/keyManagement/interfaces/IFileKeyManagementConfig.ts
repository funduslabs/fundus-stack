import type { z } from "zod";
import type { fileKeyManagementSchema } from "../schemas/fileKeyManagementSchema.ts";

/** A master key in files, such as a mounted Kubernetes secret (`fileKeyManagementSchema`). */
export interface IFileKeyManagementConfig extends Readonly<z.infer<typeof fileKeyManagementSchema>> {}
