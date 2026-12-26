# Changesets

Every change to a published package needs a changeset. Run `pnpm changeset`,
pick the affected packages and describe the change for the changelog.

Everything in this repository has one version, so one changeset raises all of it. Choose `patch` for a fix and `minor` for
a feature or a breaking change; `major` is not allowed below 1.0.0.
