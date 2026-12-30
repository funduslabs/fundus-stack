---
"@fundusstack/module-sdk": minor
---

Add `Form`, `FormProblem` and the props `problem` and `isMissing` of `Field`: fields are checked when the user leaves them, and the submit button stays enabled. The login screen, the secret forms and the `AssignmentEditor` work this way now.

Add `DatePicker`, placeholders in the shape of what loads (`SkeletonGroup`, `SkeletonValue`, `ListSkeleton`, `DescriptionListSkeleton`, `FieldSkeleton`, `TileGridSkeleton` and `skeleton` of a `DataTable` column), the tone `external` of `Badge` and `Alert`, `size="compact"` of `EmptyState`, `canAddText` of `TagInput`, and `mockApi.isDelayed` for stories. Links in an `Alert` have the colour of its text.

The chip of a secret links to `/organization/secrets`, where the console shows secrets from this version on: update the console and the products together.
