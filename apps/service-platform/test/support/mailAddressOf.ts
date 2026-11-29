/**
 * The mail address of an alias in a scenario, unique per scenario so that
 * scenarios never read each other's mail: `alice.<scenarioId>@mail.test`.
 */
export function mailAddressOf(alias: string, scenarioId: string): string {
  return `${alias.toLowerCase()}.${scenarioId}@mail.test`;
}
