/**
 * What a placeholder stands for, so that it has the shape of the value that will replace it: a line of text, a text with
 * a quieter line below it, a text with an icon before it, a badge, several badges, code, or a short number.
 */
export type ISkeletonShape =
  | "text"
  | "text-with-description"
  | "icon-with-text"
  | "badge"
  | "badges"
  | "code"
  | "number";
