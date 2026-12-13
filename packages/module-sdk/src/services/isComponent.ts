import type { ComponentType } from "react";

/**
 * Whether `value` can be rendered as a React component: a function, a class
 * or an object of `memo`, `forwardRef` or `lazy`.
 * @param value What a plugin's `load` returned.
 * @returns `true` for a component.
 */
export function isComponent(value: unknown): value is ComponentType<object> {
  if (typeof value === "function") return true;
  return typeof value === "object" && value !== null && "$$typeof" in value;
}
