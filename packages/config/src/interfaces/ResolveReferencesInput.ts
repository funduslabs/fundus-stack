/**
 * What {@link resolveReferences} needs to replace secret references.
 */
export interface ResolveReferencesInput {
  /** The parsed YAML value, any shape. */
  readonly value: unknown;
  /** Environment that `${env:NAME}` references read. */
  readonly environment: Readonly<Record<string, string | undefined>>;
  /** Collects one message per reference that cannot be resolved. */
  readonly problems: string[];
  /** Where `value` sits in the file, for messages, e.g. `platform.mail.password`. */
  readonly location: string;
}
