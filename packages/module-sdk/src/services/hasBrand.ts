/**
 * Whether `value` was branded with `prototype` by this instance of the SDK.
 * @param value Anything.
 * @param prototype One of `SDK_BRANDS`.
 * @returns `true` for a branded object.
 */
export function hasBrand(value: unknown, prototype: object): value is object {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === prototype;
}
