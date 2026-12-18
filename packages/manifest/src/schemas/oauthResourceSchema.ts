import { z } from "zod";
import { isNormalizedPath } from "../services/isNormalizedPath.ts";
import { PLAIN_PATH_PATTERN } from "../constants/PLAIN_PATH_PATTERN.ts";

/**
 * Segments that are literal (anything but `{` and `}`) or a whole
 * `{parameter}` that stands for one segment.
 */
const OAUTH_RESOURCE_PATTERN = /^(?:\/(?:[^/{}]*|\{[A-Za-z][A-Za-z0-9_]*\}))+$/u;

/**
 * A path below `/api/<slug>` served as an OAuth protected resource (ADR
 * G-0012 §7.3), e.g. `/mcp` or `/mcp/{virtualServer}`; a `{parameter}`
 * segment makes one resource per value of that segment.
 */
export const oauthResourceSchema: z.ZodString = z
  .string()
  .max(1000)
  .refine(
    (path) =>
      OAUTH_RESOURCE_PATTERN.test(path) &&
      PLAIN_PATH_PATTERN.test(path.replaceAll(/[{}]/gu, "")) &&
      isNormalizedPath(path),
    "must be a normalized absolute path without percent-encoding whose { and } only form whole {parameter} segments.",
  );
