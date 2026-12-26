@contract @product
Feature: Contract: the product's manifest
  A product serves its manifest at `/.well-known/fundus-manifest`. It validates
  against the schema of `@fundusstack/platform-sdk/manifest` and names the platform
  versions the product needs, and its SpiceDB
  fragment keeps every resource in its tenant: each definition has
  `relation tenant: tenant` and each permission ends with
  `& tenant->member`, as `schemaFragmentProblemOf` of
  `@fundusstack/server-sdk/spicedb` checks before the platform composes the schema.

  Background:
    Given the service is ready for the contract tests

  Scenario: The manifest is valid and requires a platform version
    Then the manifest the service serves is valid
    And the manifest requires a platform version

  Scenario: Every SpiceDB definition belongs to a tenant
    Then every definition of the manifest's schema fragment belongs to a tenant
