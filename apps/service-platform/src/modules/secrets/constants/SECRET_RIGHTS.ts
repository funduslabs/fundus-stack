/**
 * The rights on a folder of the secret store: `list` (names and metadata,
 * included in every other right), `reveal` (values, people only), `write`
 * (create, replace, delete secrets), `manage` (rights and folders) and `use`
 * (bind secrets to a service).
 */
export const SECRET_RIGHTS = ["list", "reveal", "write", "manage", "use"] as const;
