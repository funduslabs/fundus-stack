/**
 * The `tenant_id` of everything an operator owns (sign-ins, sessions,
 * authenticator apps and events): operators belong to no tenant. A reserved
 * UUID that `createUuidV7` never returns, because its timestamp and random
 * bits are all zero.
 */
export const OPERATOR_PARTITION = "00000000-0000-7000-8000-000000000000";
