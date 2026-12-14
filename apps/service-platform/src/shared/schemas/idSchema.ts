import { z } from "zod";

/** The id of a resource, a UUID (`createUuidV7`); the OpenAPI component `Id`. */
export const idSchema = z.uuid();
