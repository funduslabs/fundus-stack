/** The headers of a JSON:API read: the service answers `application/vnd.api+json`. Read-only: every SDK shares it. */
export const jsonApiAccept: Readonly<{
  readonly accept: "application/vnd.api+json";
}> = { accept: "application/vnd.api+json" } as const;
