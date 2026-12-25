/**
 * The largest request that imports a `.env` file, 2 MiB and 64 KiB: twice
 * `ENV_FILE_MAX_BYTES`, because JSON escapes a line break or a quote with a
 * second byte, and the document around it.
 */
export const ENV_IMPORT_MAX_BYTES = 2_162_688;
