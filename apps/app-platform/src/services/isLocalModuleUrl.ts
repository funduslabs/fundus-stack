/**
 * Whether an address may serve a local module: `http` or `https`, the host
 * exactly `localhost` or `127.0.0.1`, a port, and nothing but the origin (no
 * user name, password, path, query or fragment), as the platform checks it.
 * The host checks again before it loads a module from it, so nobody can be
 * tricked into loading a foreign server.
 *
 * @param value The address as entered or stored.
 * @returns Whether the browser may load a module from it.
 */
export function isLocalModuleUrl(value: string): boolean {
  const url = URL.parse(value.trim());
  if (url === null) return false;
  const isOrigin = [url.username, url.password, url.search, url.hash].every((part) => part === "");
  return (
    (url.protocol === "http:" || url.protocol === "https:") &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
    url.port !== "" &&
    isOrigin &&
    url.pathname === "/"
  );
}
