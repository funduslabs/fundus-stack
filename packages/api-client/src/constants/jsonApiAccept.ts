/** The headers of a JSON:API read: the service answers `application/vnd.api+json`. Frozen: every SDK shares it. */
export const jsonApiAccept: Readonly<{
  readonly accept: "application/vnd.api+json";
}> = Object.freeze({ accept: "application/vnd.api+json" } as const);
