/** Which file of which module of which tenant: the key of a cached module file. */
export interface IModuleFileKey {
  /** The tenant the file was served to. */
  readonly tenantId: string;
  /** The slug of the module. */
  readonly slug: string;
  /** The path of the file below the module's address. */
  readonly path: string;
}
