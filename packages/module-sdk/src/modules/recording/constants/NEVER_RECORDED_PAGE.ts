/**
 * The `staticData` of a route whose page and all pages below it are never
 * recorded: `createRoute({ …, staticData: NEVER_RECORDED_PAGE })`.
 */
export const NEVER_RECORDED_PAGE: { readonly isNeverRecorded: true } = Object.freeze({
  isNeverRecorded: true,
});
