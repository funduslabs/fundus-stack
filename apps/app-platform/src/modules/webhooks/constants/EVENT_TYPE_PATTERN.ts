/** An event type (`platform.user.created`), a group of them (`platform.user.*`) or `*`, as the platform defines them. */
export const EVENT_TYPE_PATTERN = /^(?:\*|[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9_]*)*\.(?:[a-z][a-z0-9_]*|\*))$/u;
