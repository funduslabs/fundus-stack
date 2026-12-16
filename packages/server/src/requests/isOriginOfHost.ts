/** Host names that reach the machine itself, the only ones a browser sends `Secure` cookies to over HTTP. */
const LOOPBACK_HOST = /^(?:localhost|.+\.localhost|127\.0\.0\.1|\[::1\])$/u;

/**
 * Whether an `Origin` header names the requested host. The scheme the
 * service sees says nothing: TLS usually ends before it. So the origin is
 * the host over HTTPS, and on a loopback name over HTTP too, which are the
 * only origins a browser sends the session cookies from.
 *
 * @param origin - the `Origin` header, `null` when the request has none
 * @param host - the host of the request, with its port if it has one
 * @returns whether the two are the same origin
 */
export function isOriginOfHost(origin: string | null, host: string): boolean {
  if (origin === null) return false;
  const secure = new URL(`https://${host}`);
  if (origin === secure.origin) return true;
  const plain = new URL(`http://${host}`);
  return LOOPBACK_HOST.test(plain.hostname) && origin === plain.origin;
}
