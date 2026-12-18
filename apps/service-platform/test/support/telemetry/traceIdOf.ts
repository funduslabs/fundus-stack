/**
 * The trace id of a `traceresponse` header (`00-<trace id>-<span id>-<flags>`),
 * the one correlation id of a request; empty without the header.
 */
export function traceIdOf(traceresponse: string | undefined): string {
  return traceresponse?.split("-")[1] ?? "";
}
