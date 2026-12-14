---
name: feature-idea
description: Grill the user about a new feature idea until it is sharp, then file it as one issue in a chosen Linear project. Use when the user has a feature idea, wants to capture or refine one, or asks to add an idea to a Linear project.
---

# Feature idea

Turn a rough idea into **one Linear issue** in **one Linear project**. That
issue is the only output: the session ends with the issue filed, and the
repository stays untouched.

Interview the user relentlessly, grilling-style, until the idea is sharp
enough that someone else could pick it up. Map it as a **design tree**: every
decision branches into the decisions that hang off it.

## 1. Fix the target project

Read the Linear projects (Linear MCP `list_projects`). If the user named a
project, match it; otherwise the project is the first question of round one,
with your recommendation based on the idea.

Once the project is fixed, read its description and its open issues
(`list_issues` with `project`). They tell you the scope, the repository
(project label in the `Repo` group) and any issue the idea duplicates or
relates to.

Done when the project is confirmed by the user and you have read its issues.

## 2. Grill in rounds

Work the tree in **rounds**. The **frontier** is every decision whose
prerequisites are already settled. Ask the whole frontier in one round,
numbered, each with your recommended answer, then wait for the answers:

```
❓ **Q1** - **<question title>**: <question body, with choices where useful>

➡️ <your recommended answer>

---

❓ **Q2** - ...
```

Each round reshapes the tree: recompute the frontier and ask the next round.
A question that depends on another question still open belongs to a later
round.

Facts are your job: look them up in Linear, in `docs/architecture.md`,
`docs/conventions.md`, the product's ADRs in the `workspace` vault
(`docs/products/<slug>/decisions/`) and the product's README. Decisions
are the user's: put each one to them.

The branches every idea visits:

- **Problem**: what hurts today, for whom (the roles the product names, e.g.
  CISO, platform team, IAM team, business user), and how they cope now.
- **Outcome**: what is true once it ships, and how anyone would notice.
- **Scope**: the smallest version worth building, and what is explicitly out.
- **Placement**: could another Fundus product use it? Then it is a shared
  module and belongs in a `Stack: …` project, even if the user started in a
  product project. Cloud-only? Then it belongs in a `fundus-cloud` project
  (ADR G-0004). Move the issue to the right project when the answer changes it.
- **Contracts**: does it change `EventEnvelope`, `Principal`/`Session`,
  `AuthMethod` or `FundusError`? Then it carries the `contract` label and
  needs an ADR.
- **Events and tenancy**: which state changes it introduces, each emitting a
  `EventEnvelope` with a `tenantId`.
- **Relations**: duplicates (stop and point to the existing issue), issues it
  blocks, issues that block it.

Done when the frontier is empty: every branch visited, nothing silently
assumed.

## 3. Confirm the draft

Show the issue exactly as it will be filed:

- **Title**: short, imperative, public-safe.
- **Project**, **priority**, **labels**: `Type` (`Feature` or
  `Improvement`), `Repo` (from the project), `Area` when one fits, plus
  `contract` or `security` when they apply.
- **Relations**: blocks, blocked by, related.
- **Description**:

  ```markdown
  ## Problem

  ## Who

  ## Outcome

  ## Scope

  Out of scope:

  ## Notes

  Placement, contracts, events, open questions.
  ```

Issues in `fundusstack` and `fundus-mcp-gateway` projects appear in comments
on those public repositories: keep title and description public-safe,
technical, free of customer names, pricing and Cloud plans. Confidential
context goes into a `fundus-cloud` issue linked as related.

Done when the user confirms the draft.

## 4. File it

Create the issue (`save_issue`) in the project's team, state `Backlog`, with
the confirmed labels and relations. Reply with the issue identifier and URL.

Done when the issue exists and its URL is in your reply.
