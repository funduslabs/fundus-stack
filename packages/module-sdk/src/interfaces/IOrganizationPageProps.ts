/** What the host tells a page of `platform.organization.pages` about itself. */
export interface IOrganizationPageProps {
  /** Semver of the platform the console runs. */
  readonly platformVersion: string;
  /** The slugs of the modules of the tenant that the console could not load. */
  readonly failedModules: readonly string[];
}
