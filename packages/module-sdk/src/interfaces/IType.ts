/**
 * A type that exists only for TypeScript, such as the props of a `component`
 * extension point or the value of a `value` extension point. Created with
 * `type<T>()`; it is an empty object at runtime.
 */
export interface IType<TValue> {
  /** Never set: it carries the type. */
  readonly "~type"?: TValue;
}
