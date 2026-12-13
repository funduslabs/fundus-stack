/**
 * A frozen copy of `value` whose prototype is `prototype`, one of
 * `SDK_BRANDS`.
 * @param value The object to copy.
 * @param prototype The brand.
 * @returns The frozen, branded copy.
 */
export function brand<TValue extends object>(value: TValue, prototype: object): TValue {
  const branded: TValue = Object.setPrototypeOf({ ...value }, prototype);
  return Object.freeze(branded);
}
