/** A secret or folder one level below a path of a secret source. Never a value. */
export interface ISecretEntry {
  /** `secret` for a value, `folder` for a path below. */
  readonly kind: "secret" | "folder";
  /** The name; a secret whose name fails `isSecretName` is not bindable. */
  readonly name: string;
  /** Opaque; it changes when the value changes. Only when the source knows it. */
  readonly version?: string;
  /** When the value last changed. Only when the source knows it. */
  readonly updatedAt?: Date;
}
