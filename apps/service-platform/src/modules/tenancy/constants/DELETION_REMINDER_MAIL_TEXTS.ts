/**
 * The texts of the reminder of deletions to operators, by language. The
 * entries take `{name}` and `{slug}` of the organization, `{product}`,
 * `{state}`, `{day}` (`2026-01-31`, UTC), `{services}` and `{allowed}`.
 */
export const DELETION_REMINDER_MAIL_TEXTS = {
  en: {
    subject: "Waiting to be deleted",
    preview: "Organizations or products wait for an operator to delete them for good.",
    heading: "Waiting to be deleted",
    intro:
      "These wait to be deleted for good. Nothing is deleted by itself: an operator starts or cancels each deletion.",
    action: "Every pending deletion",
    organization: "Organization {name} ({slug}): {state}",
    product: "Product {product} of organization {name} ({slug}): {state}",
    marked: "marked for deletion on {day}; {allowed}",
    beingDeleted: "being deleted; not confirmed by: {services}",
    disabled: "disabled on {day}; {allowed}",
    dataBeingDeleted: "its data is being deleted",
    dataUnconfirmed: "its data is being deleted; not confirmed by: {services}",
    canStart: "an operator can start the final deletion",
    startsOn: "the final deletion can start on {day}",
  },
  de: {
    subject: "Warten auf Löschung",
    preview: "Organisationen oder Produkte warten darauf, dass ein Operator sie endgültig löscht.",
    heading: "Warten auf Löschung",
    intro:
      "Diese Einträge warten darauf, endgültig gelöscht zu werden. Nichts wird von selbst gelöscht: Ein Operator startet oder bricht jede Löschung ab.",
    action: "Alle ausstehenden Löschungen",
    organization: "Organisation {name} ({slug}): {state}",
    product: "Produkt {product} der Organisation {name} ({slug}): {state}",
    marked: "am {day} zum Löschen markiert; {allowed}",
    beingDeleted: "wird gelöscht; nicht bestätigt von: {services}",
    disabled: "am {day} deaktiviert; {allowed}",
    dataBeingDeleted: "die Daten werden gelöscht",
    dataUnconfirmed: "die Daten werden gelöscht; nicht bestätigt von: {services}",
    canStart: "ein Operator kann die endgültige Löschung starten",
    startsOn: "die endgültige Löschung kann am {day} starten",
  },
} as const;
