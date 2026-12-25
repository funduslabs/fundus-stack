/** The texts of the invitation mail, by language; `{organization}` is the name of the organization, `{days}` how long the invitation is valid, more than one day. */
export const INVITATION_MAIL_TEXTS = {
  en: {
    subject: "You are invited to {organization}",
    preview: "Join {organization} on Fundus.",
    heading: "You are invited to {organization}",
    intro: "You are invited to join {organization} on Fundus.",
    action: "Accept the invitation",
    validity: "The invitation is valid for {days} days.",
    validityOneDay: "The invitation is valid for 1 day.",
    unexpected: "If you did not expect this invitation, ignore this mail.",
    addressSource:
      "We received your address from the person who invited you. We use it for this invitation and, if you accept it, for your account in {organization}.",
  },
  de: {
    subject: "Einladung zu {organization}",
    preview: "Treten Sie {organization} auf Fundus bei.",
    heading: "Sie sind zu {organization} eingeladen",
    intro: "Sie sind eingeladen, {organization} auf Fundus beizutreten.",
    action: "Einladung annehmen",
    validity: "Die Einladung ist {days} Tage gültig.",
    validityOneDay: "Die Einladung ist 1 Tag gültig.",
    unexpected: "Falls Sie diese Einladung nicht erwartet haben, ignorieren Sie diese E-Mail.",
    addressSource:
      "Ihre Adresse haben wir von der Person erhalten, die Sie eingeladen hat. Wir nutzen sie für diese Einladung und, wenn Sie sie annehmen, für Ihr Konto in {organization}.",
  },
} as const;
