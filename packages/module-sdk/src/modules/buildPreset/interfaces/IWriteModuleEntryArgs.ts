/** The arguments of `writeModuleEntry`. */
export interface IWriteModuleEntryArgs {
  /** The project root. */
  readonly root: string;
  /** The file with the module configuration, relative to `root`. */
  readonly module: string;
  /** The platform range the build sets. */
  readonly platform: string;
}
