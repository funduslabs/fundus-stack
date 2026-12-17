/** Opens a path of the console, with search parameters such as `{ action: "create" }`. */
export interface IOpenPath {
  /** The function a command menu item runs to open `path`. */
  (path: string, search?: Readonly<Record<string, string>>): () => void;
}
