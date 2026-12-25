/** What an uploaded logo may be at most, and what its conversion may take. */
export const LOGO_LIMITS = {
  /** Length of the file in base64: 1 MiB. */
  base64Length: 1_398_104,
  /** Bytes of the request document with the file in it, the `maxBodyBytes` of the operation. */
  documentBytes: 1_400_000,
  /** Width times height. */
  pixels: 8_000_000,
  /** Scans of a JPEG; a progressive one of the usual programs has about ten. */
  scans: 32,
  /** Milliseconds until a conversion is stopped; an ordinary one needs about a tenth of a second of a processor core. */
  conversionMs: 8_000,
  /** Tenants whose logos a replica converts or keeps waiting, one after the other; together within the gateway's 30 seconds. */
  queueLength: 3,
  /** Conversions of a tenant per window, on all replicas together. */
  conversionsPerTenant: 10,
  /** Milliseconds of that window. */
  windowMs: 600_000,
  /** Memory of the WebAssembly of a conversion in pages of 64 KiB: 192 MiB. */
  memoryPages: 3_072,
  /** Memory of the JavaScript heap of a conversion in MiB. */
  heapMegabytes: 64,
} as const;
