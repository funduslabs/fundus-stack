/** The module and file a request below `/_modules/` asks for, as `moduleFileOf` reads them. */
export interface IModuleFileRequest {
  /** Slug of the module. */
  readonly slug: string;
  /** Path of the file below the module's address. */
  readonly path: string;
  /** Whether it is asked for the checks of the administration (`/_modules/_check/…`). */
  readonly isCheck: boolean;
}
