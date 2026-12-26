import { SECRET_PATH_MAX_LENGTH } from "../constants/SECRET_PATH_MAX_LENGTH.ts";

/** A segment of a path; `.` and `..` are refused separately. */
const SEGMENT = /^[A-Za-z0-9_.-]+$/u;

/**
 * Whether a text is the path of a folder: `/`, or `/` followed by segments of
 * `[A-Za-z0-9_.-]` joined by `/`, such as `/payments/db`, of at most 512
 * characters. Empty segments, `.` and `..` and a trailing `/` are refused.
 * The same paths address a secret source (`secretSource.v1.json`).
 *
 * @param path - The path to check.
 * @returns Whether it is a path of a folder.
 */
export function isSecretPath(path: string): boolean {
  if (path === "/") return true;
  if (!path.startsWith("/") || path.length > SECRET_PATH_MAX_LENGTH) return false;
  return path
    .slice(1)
    .split("/")
    .every((segment) => SEGMENT.test(segment) && segment !== "." && segment !== "..");
}
