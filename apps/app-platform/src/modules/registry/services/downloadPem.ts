/**
 * Saves a PEM as a file through the browser's download, without a request:
 * the page already holds the certificate.
 *
 * @param fileName The name of the file, e.g. `certificate-authority.pem`.
 * @param pem The PEM text.
 */
export function downloadPem(fileName: string, pem: string): void {
  const url = URL.createObjectURL(new Blob([pem], { type: "application/x-pem-file" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
