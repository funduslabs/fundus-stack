/** Props of `SourcePathBrowser`. */
export interface ISourcePathBrowserProps {
  /** The id of the secret source. */
  readonly sourceId: string;
  /** The open path in it. */
  readonly path: string;
  /** Called with the path the user opens. */
  readonly onPathChange: (path: string) => void;
}
