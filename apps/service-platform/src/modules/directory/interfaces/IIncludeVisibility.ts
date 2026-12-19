/**
 * What `include` asks for on users or service accounts and what the caller
 * may see of it.
 */
export interface IIncludeVisibility {
  /** The requested relationships. */
  readonly wanted: ReadonlySet<string>;
  /** Whether the caller holds `platform.view_access`. */
  readonly canViewAccess: boolean;
  /** Whether the caller holds `platform.view_directory`. */
  readonly canViewDirectory: boolean;
}
