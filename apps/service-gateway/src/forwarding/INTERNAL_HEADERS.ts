/** Headers of the client that never reach `service-platform` or a product. */
export const INTERNAL_HEADERS: ReadonlySet<string> = new Set(["x-fundus-admission", "x-fundus-lookup"]);
