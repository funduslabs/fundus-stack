/**
 * An event type (`user.deactivated`), a namespace with `.*` (`user.*`), or
 * `*`: what webhook subscribers filter by.
 */
export const eventTypePattern = /^(?:\*|[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*\.(?:[a-z][a-z0-9_]*|\*))$/u;
