import { z } from "zod";

/** The parts of the OpenAPI document of a service the gateway reads for its public address; `serversSchema` and `operationSchema` read the rest. */
export const serviceDocumentSchema = z.looseObject({
  servers: z.unknown().optional(),
  /** The path items; each may have `servers` and other members besides its operations. */
  paths: z.record(z.string(), z.record(z.string(), z.unknown())),
});
