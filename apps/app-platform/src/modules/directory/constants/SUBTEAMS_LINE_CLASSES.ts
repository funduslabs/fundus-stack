/**
 * Look of the line that leads from the last subteam to the members below it: it fades with them, instead of
 * coming and going at once.
 */
export const SUBTEAMS_LINE_CLASSES =
  "[&>ul>li:last-child]:before:block! [&>ul>li:last-child]:before:transition-opacity [&>ul>li:last-child]:before:duration-200 [&>ul>li:last-child]:before:ease-snappy";
