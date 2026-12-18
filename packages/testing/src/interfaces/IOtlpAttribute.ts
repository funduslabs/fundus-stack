/**
 * One attribute of an OTLP/JSON export: a key and its typed value.
 */
export interface IOtlpAttribute {
  /** Attribute name, e.g. `fundus.operation_id`. */
  readonly key: string;
  /** The value, e.g. `{ stringValue: "getVersion" }`. */
  readonly value: Readonly<Record<string, unknown>>;
}
