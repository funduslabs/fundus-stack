/** The classes of a `CardFooter` by its `tone`: a rule for `neutral`, a tint for `warning` and `danger`. */
export const CARD_FOOTER_TONES = {
  neutral: "rule-t bg-surface-sunken/60",
  warning: "border-t border-warning/30 bg-warning-subtle [&>svg]:text-warning",
  danger: "border-t border-danger/25 bg-danger-subtle [&>svg]:text-danger",
} as const;
