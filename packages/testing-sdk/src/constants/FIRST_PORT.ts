/**
 * The ports handed out: below the ephemeral ranges of Linux (32768–60999)
 * and macOS (49152–65535), from which the operating system picks the port
 * of a `listen(0)`, an outgoing connection or a published container port.
 * A port of the ephemeral range that was free a moment ago can be handed
 * to one of those before the caller binds it, and the caller's server then
 * fails while the other one answers its requests.
 */
export const FIRST_PORT = 20_000;
