/**
 * Error codes shared by every Fundus product. Products may add their own
 * codes, but should prefer these so API consumers can rely on them.
 */
export type FundusErrorCode =
  | "bad_request"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "invalid_config"
  | "internal"
  | (string & {});

const STATUS_BY_CODE: Record<string, number> = {
  bad_request: 400,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  invalid_config: 500,
  internal: 500,
};

export interface FundusErrorOptions {
  status?: number;
  details?: Record<string, unknown>;
  cause?: unknown;
}

/** The one error type that crosses package and product boundaries. */
export class FundusError extends Error {
  override readonly name = "FundusError";
  readonly code: FundusErrorCode;
  readonly status: number;
  readonly details: Record<string, unknown> | undefined;

  constructor(code: FundusErrorCode, message: string, options: FundusErrorOptions = {}) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.code = code;
    this.status = options.status ?? STATUS_BY_CODE[code] ?? 500;
    this.details = options.details;
  }

  toJSON(): { code: string; message: string; details?: Record<string, unknown> } {
    return this.details
      ? { code: this.code, message: this.message, details: this.details }
      : { code: this.code, message: this.message };
  }
}

export function isFundusError(value: unknown): value is FundusError {
  return value instanceof FundusError;
}
