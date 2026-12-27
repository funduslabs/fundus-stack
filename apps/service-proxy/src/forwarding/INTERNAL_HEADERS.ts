/** Headers of the client that never reach `service-platform` or a product. */
export const INTERNAL_HEADERS: readonly string[] = ["x-fundus-admission", "x-fundus-lookup"] as const;
