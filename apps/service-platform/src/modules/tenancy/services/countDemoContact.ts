import { useDemoContacts } from "../clients/useDemoContacts.ts";

/**
 * Counts one reported click on "Talk to us" for the metric of
 * `observeDemoContacts`.
 *
 * @param feature - The full name of the feature, one of `offFeaturesOf`.
 */
export function countDemoContact(feature: string): void {
  const contacts = useDemoContacts();
  contacts.set(feature, (contacts.get(feature) ?? 0) + 1);
}
