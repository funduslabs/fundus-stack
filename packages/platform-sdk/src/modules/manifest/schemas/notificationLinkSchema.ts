import { z } from "zod";
import { isNormalizedPath } from "../services/isNormalizedPath.ts";
import { PLAIN_PATH_PATTERN } from "../constants/PLAIN_PATH_PATTERN.ts";

/**
 * Segments that are literal (anything but `{` and `}`) or a whole `{field}`
 * that stands for one segment.
 */
const NOTIFICATION_LINK_PATTERN = /^(?:\/(?:[^/{}]*|\{[A-Za-z][A-Za-z0-9_]*\}))+$/u;

/**
 * The page a notification is about, a path below the product's own pages in
 * the console (`/<slug>/…`), e.g. `/notebooks/{notebook}`; a `{field}`
 * segment is filled from the event's `data`.
 */
export const notificationLinkSchema: z.ZodString = z
  .string()
  .max(1000)
  .refine(
    (path) =>
      NOTIFICATION_LINK_PATTERN.test(path) &&
      PLAIN_PATH_PATTERN.test(path.replaceAll(/[{}]/gu, "")) &&
      isNormalizedPath(path),
    "must be a normalized absolute path without percent-encoding whose { and } only form whole {field} segments.",
  );
