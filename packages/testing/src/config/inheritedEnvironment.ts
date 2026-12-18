/**
 * The environment of the test process, which a started service inherits
 * before its own variables.
 *
 * @returns The variables of `process.env`.
 */
export function inheritedEnvironment(): NodeJS.ProcessEnv {
  return { ...process.env };
}
