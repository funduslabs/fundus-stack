/**
 * `TValue` with every member that `TShape` does not declare typed as
 * `never`, at every depth, so a misspelled member of a manifest literal
 * is a type error instead of being dropped by the schema.
 */
export type ExactManifest<TShape, TValue> = TValue extends readonly (infer TItem)[]
  ? NonNullable<TShape> extends readonly (infer TShapeItem)[]
    ? readonly ExactManifest<TShapeItem, TItem>[]
    : TValue
  : TValue extends object
    ? {
        [TKey in keyof TValue]: TKey extends keyof NonNullable<TShape>
          ? ExactManifest<NonNullable<TShape>[TKey], TValue[TKey]>
          : never;
      }
    : TValue;
