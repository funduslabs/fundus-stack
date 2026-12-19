/**
 * The body of a response as UTF-8 text, or `undefined` once it grows past
 * `maxBytes`, in which case the rest is not read. Rejects when reading
 * fails, for example on the request's timeout.
 *
 * @param response - The response whose body is read.
 * @param maxBytes - The most bytes the body may have.
 * @returns The body as text, or `undefined` when it is larger than `maxBytes`.
 */
export async function readLimitedText(response: Response, maxBytes: number): Promise<string | undefined> {
  if (Number(response.headers.get("content-length") ?? 0) > maxBytes) {
    await response.body?.cancel();
    return undefined;
  }
  const reader = response.body?.getReader();
  if (reader === undefined) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return undefined;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}
