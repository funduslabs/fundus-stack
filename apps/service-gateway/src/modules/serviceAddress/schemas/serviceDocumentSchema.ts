import { z } from "zod";

/** The parts of the OpenAPI document of a service the gateway reads for its public address; `servicePathsOf` reads the operations. */
export const serviceDocumentSchema = z.looseObject({
  /** The path items; each may have `servers` and other members besides its operations. */
  paths: z.record(z.string(), z.record(z.string(), z.unknown())),
});
