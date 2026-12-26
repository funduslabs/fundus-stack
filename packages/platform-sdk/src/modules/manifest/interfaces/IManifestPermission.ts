import type { z } from "zod";
import type { permissionSchema } from "../schemas/permissionSchema.ts";

/**
 * A tenant-wide permission a product declares besides `<slug>.use`.
 */
export type IManifestPermission = z.infer<typeof permissionSchema>;
