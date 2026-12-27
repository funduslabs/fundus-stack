import type { ClientRequest } from "node:http";
import type { Socket } from "node:net";

/** The errors of a write into a connection that the other side has closed. */
const CLOSED_CODES: readonly string[] = ["EPIPE", "ECONNRESET"] as const;

/**
 * Lets the answer of a server count that closed the connection before it had
 * read the whole body. The rest of the body cannot be written then, and
 * Node.js destroys the connection at the first write that fails, together
 * with an answer that has arrived but was not read yet. So such a write
 * counts as done here: what is left of the body is dropped, the connection
 * is used for no other request, and reading goes on. It ends at once, with
 * the answer or, when there is none, with the error of a closed connection.
 *
 * @param request - The request, before it has a connection.
 */
export function keepReadingAfterFailedWrite(request: ClientRequest): void {
  request.once("socket", (socket: Socket) => {
    let isClosed = false;
    /** Calls back without the error when the write failed because the other side has closed the connection. */
    const written = (done: (error?: Error | null) => void, error?: Error | null): void => {
      if (!isClosedError(error)) return done(error);
      isClosed = true;
      Object.assign(request, { shouldKeepAlive: false });
      return done();
    };
    const write = socket._write.bind(socket);
    const writev = socket._writev?.bind(socket);
    // The methods Node.js has for a stream to write with, here in front of the socket's own.
    Object.assign(socket, {
      _write: (...[chunk, encoding, done]: Parameters<Socket["_write"]>) =>
        isClosed ? done() : write(chunk, encoding, (error) => written(done, error)),
      _writev: (...[chunks, done]: Parameters<NonNullable<Socket["_writev"]>>) =>
        isClosed ? done() : writev?.(chunks, (error) => written(done, error)),
    });
    // The connection may serve another request, which gets its own.
    request.once("close", () => {
      Reflect.deleteProperty(socket, "_write");
      Reflect.deleteProperty(socket, "_writev");
    });
  });
}

/** Whether a write failed because the other side has closed the connection. */
function isClosedError(error: Error | null | undefined): boolean {
  return error instanceof Error && "code" in error && CLOSED_CODES.includes(String(error.code));
}
