---
"@funduslabs/ui": major
---

The `LoginScreen` is a controlled step machine for passwordless sign-in (ADR 0014): `step` (`LoginStep`: `email`, `email-code`, `mfa`, `mfa-enrollment`, `recovery-codes`) with the callbacks `onEmailSubmit`, `onEmailCodeSubmit`, `onResendCode`, `onMfaEnroll`, `onMfaSubmit` (`MfaSubmission`), `onRecoveryCodesSaved` and `onRestart`. `disabledActions` (`LoginAction`: `submit`, `resend`, exported) turns off single actions after a rate limit. SSO enforcement (`breakGlassOnly`) puts the code form behind an emergency-account entry. English and German texts ship as `loginScreenLabels`. New component `QrCode`. `CopyButton` catches clipboard failures and announces `failedLabel`. Breaking: `onPasswordSignIn` and the `password` label are removed, and `labels` has new keys.
