import type { z } from "zod";
import type { tlsFilesSchema } from "../schemas/tlsFilesSchema.ts";

/** The TLS files of a service: certificate, private key and trusted authority. */
export type ITlsFiles = z.infer<typeof tlsFilesSchema>;
