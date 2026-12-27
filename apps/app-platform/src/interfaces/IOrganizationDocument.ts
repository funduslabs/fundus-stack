/** The parts of `GET /organization` the host reads. */
export interface IOrganizationDocument {
  /** The organization, i.e. the tenant. */
  readonly data: {
    readonly id: string;
    readonly attributes: {
      readonly name: string;
      /** Where the members ask for help; absent when the installation names no address. */
      readonly supportUrl?: string;
    };
  };
}
