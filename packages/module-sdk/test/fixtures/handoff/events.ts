// The events of the vault note "Module SDK", as the contracts package of
// `handoff` publishes them.
import { defineEvent, type IEvent, type IServerEvent, serverEvent, type } from "@fundusstack/module-sdk";

/** A fact only `handoff` tells others. */
export const handoffOpened: IEvent<{ handoffId: string }> = defineEvent({
  id: "handoff.opened",
  direction: "emitted",
  description: "The user opened a handoff.",
  payload: type<{ handoffId: string }>(),
});

/** A request anyone sends and `handoff` fulfils. */
export const handoffOpenRequested: IEvent<{ handoffId: string }> = defineEvent({
  id: "handoff.open_requested",
  direction: "accepted",
  description: "Someone asks handoff to open a handoff.",
  payload: type<{ handoffId: string }>(),
});

/** An event type of the realtime channel. */
export const userDeleted: IServerEvent<{ userId: string }> = serverEvent<{ userId: string }>(
  "platform.user.deleted",
);
