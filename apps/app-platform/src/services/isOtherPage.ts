/**
 * Whether a navigation leaves the page; another search or hash on the same page does not.
 *
 * @param navigation Where it starts and where it goes.
 * @returns `true` if the path changes.
 */
export function isOtherPage(navigation: {
  readonly current: { readonly pathname: string };
  readonly next: { readonly pathname: string };
}): boolean {
  return navigation.current.pathname !== navigation.next.pathname;
}
