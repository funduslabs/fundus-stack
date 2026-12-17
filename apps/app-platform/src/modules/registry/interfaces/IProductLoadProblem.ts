/**
 * Why the console cannot load an enabled product: the platform does not
 * support its version, cannot reach it, or the console failed to load it.
 */
export type IProductLoadProblem = "incompatible" | "unreachable" | "failed";
