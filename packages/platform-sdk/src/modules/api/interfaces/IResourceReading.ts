import type { z } from "zod";

/** How to read the resource objects of one JSON:API type. */
export interface IResourceReading<TResource> {
  /** The operation, for errors: `GET /organization/users`. */
  readonly operation: string;
  /** The JSON:API `type` every resource object must have: `users`. */
  readonly type: string;
  /** The schema of the resource, its attributes with `id`; attributes it does not name are dropped. */
  readonly schema: z.ZodType<TResource>;
}
