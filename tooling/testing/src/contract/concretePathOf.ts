/** A path parameter of a template: `{name}`. */
const PARAMETER_PATTERN = /\{[^}]+\}/gu;

/**
 * A path of an operation's template with every parameter set to an id no
 * tenant has, for requests that must fail before any resource is read.
 */
export function concretePathOf(template: string): string {
  return template.replaceAll(PARAMETER_PATTERN, "contract_unknown");
}
