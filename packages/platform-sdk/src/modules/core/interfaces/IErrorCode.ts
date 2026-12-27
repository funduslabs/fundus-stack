import type { ERROR_CODES } from "../errors/ERROR_CODES.ts";

/** A code of the error code registry `ERROR_CODES`. */
export type IErrorCode = keyof typeof ERROR_CODES;
