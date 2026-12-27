/** The address of an organization, in the part of its own and the part it shares. */
export interface IOrganizationAddress {
  /** The organization's own part, such as `acme`; the whole host without a shared part. */
  readonly own: string;
  /** The part it shares with other organizations, with its dot, such as `.example.com`. */
  readonly shared?: string;
}
