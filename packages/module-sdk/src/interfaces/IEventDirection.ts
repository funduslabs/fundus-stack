/**
 * Who publishes a browser event: `emitted` is a fact only its owner tells
 * others, `accepted` a request anyone sends and its owner fulfils.
 */
export type IEventDirection = "emitted" | "accepted";
