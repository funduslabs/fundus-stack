/** What a function that can fail returns: its value, or the failure (07 Code style § 7.10 (1)). */
export type IResult<TValue, TError> =
  | { readonly isOk: true; readonly value: TValue }
  | { readonly isOk: false; readonly error: TError };
