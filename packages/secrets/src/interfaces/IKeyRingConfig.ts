import type { z } from "zod";
import type { keyRingConfigSchema } from "../schemas/keyRingConfigSchema.ts";

/**
 * A key ring as written in `fundus.config.yaml`, after `${env:…}` and
 * `${file:…}` references are resolved (`keyRingConfigSchema`).
 */
export interface IKeyRingConfig extends Readonly<z.infer<typeof keyRingConfigSchema>> {}
