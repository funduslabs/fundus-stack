/** Reads a text by its key as the translations write it, with its placeholders: the `t` of i18next. */
export type IReadTemplate<TKey extends string> = (
  key: TKey,
  options: { readonly skipInterpolation: true },
) => string;
