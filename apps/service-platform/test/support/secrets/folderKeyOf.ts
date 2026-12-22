/** The name a scenario remembers a folder's id by: `folder.root`, or `folder.payments.db` for `/payments/db`. */
export function folderKeyOf(path: string): string {
  return path === "/" ? "folder.root" : `folder${path.replaceAll("/", ".")}`;
}
