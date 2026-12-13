/**
 * The property `key` of an object whose shape is not known yet, such as a
 * module configuration before the host checked it.
 * @param value The object.
 * @param key The name of the property.
 * @returns The value of the property, unchecked.
 */
export function fieldOf(value: object, key: string): unknown {
  const field: unknown = Reflect.get(value, key);
  return field;
}
