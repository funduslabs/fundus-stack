/** Props of `SourcePathLevel`. */
export interface ISourcePathLevelProps {
  /** The path of the level. */
  readonly level: string;
  /** Its name. */
  readonly name: string;
  /** Called with the path when the user opens it. */
  readonly onPathChange: (path: string) => void;
}
