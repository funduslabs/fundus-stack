/**
 * Reads a file of the user's device as a data URL, for its preview and its
 * upload in base64.
 *
 * @param file The file.
 * @returns The data URL, or `undefined` when the browser cannot read the file.
 */
export function readDataUrl(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.addEventListener("loadend", () =>
      resolve(typeof reader.result === "string" ? reader.result : undefined),
    );
    reader.readAsDataURL(file);
  });
}
