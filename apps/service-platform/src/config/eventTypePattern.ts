/**
 * An event type (`platform.user.deactivated`), its start with `.*`
 * (`platform.user.*`), or `*`: what webhook subscribers filter by.
 */
export const eventTypePattern = /^(?:\*|[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9_]*)*\.(?:[a-z][a-z0-9_]*|\*))$/u;
