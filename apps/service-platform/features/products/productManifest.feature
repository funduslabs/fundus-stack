Feature: The manifest of a product
  The platform reads each product's manifest at
  `/.well-known/fundus-manifest`, at its start and then regularly. A product
  whose manifest is missing, invalid or does not fit the platform stays off,
  and the owner and the admins see why (`statusReason`). When a manifest that
  was valid cannot be fetched for a time, the last one stays in use.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"

  Scenario: A product keeps working while its manifest cannot be fetched
    When the manifest of the product "notes" cannot be fetched
    And "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme" until the response value "/data/attributes/statusReason" is "the last valid manifest is in use: the manifest answered 503"
    Then the response value "/data/attributes/status" is "available"
    And the response value "/data/attributes/module/remoteName" is "fundus_notes"
    And the response matches the documented schema
    When "bob" sends GET "/api/notes/anything" to tenant "acme"
    Then the response status is 200
    When "bob" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response value "/data/attributes/status" is "available"
    And the response has no value "/data/attributes/statusReason"
    When the product "notes" serves its manifest again
    And the platform has read the manifest of "notes" again
    And "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response has no value "/data/attributes/statusReason"

  Scenario: An invalid manifest keeps the product off, also once it cannot be fetched
    When the product "notes" serves an invalid manifest
    And "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme" until the response value "/data/attributes/status" is "incompatible"
    Then the response matches the documented schema
    And I remember the response value "/data/attributes/statusReason" as "reason"
    When "bob" sends GET "/api/notes/anything" to tenant "acme"
    Then the response status is 503
    And the response is the error "product_unavailable"
    When the manifest of the product "notes" cannot be fetched
    And the platform has read the manifest of "notes" again
    And "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response value "/data/attributes/status" is "incompatible"
    And the response value "/data/attributes/statusReason" is "{reason}"
    When the product "notes" serves its manifest again
    Then "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme" until the response value "/data/attributes/status" is "available"

  Scenario: The owner reads why a product is off
    When "alice" sends GET "/api/platform/v1/organization/products/legacy" to tenant "acme"
    Then the response value "/data/attributes/statusReason" is "it needs platform 9.x"
    When "alice" sends GET "/api/platform/v1/organization/products/garbled" to tenant "acme"
    Then the response value "/data/attributes/status" is "incompatible"
    And the response value "/data/attributes/statusReason" is "the manifest is malformed JSON"

  Scenario: A product that still serves the earlier path and format is read
    When "alice" sends GET "/api/platform/v1/organization/products/wiki" to tenant "acme"
    Then the response value "/data/attributes/status" is "available"
    And the response value "/data/attributes/name" is "Wiki"
