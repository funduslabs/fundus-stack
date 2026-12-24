/**
 * Who holds a relation of the installation in SpiceDB according to the
 * configuration.
 */
export interface IInstallationRelation {
  /** `member` of the operators, `demo_manager` of the service for demos. */
  readonly relation: "member" | "demo_manager";
  /** The kind of its subjects. */
  readonly subjectType: "operator" | "service_account";
  /** The ids of the configured subjects. */
  readonly configured: ReadonlySet<string>;
}
