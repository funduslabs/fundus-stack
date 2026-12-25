@replica
Feature: The platform and a product are raised to a new version
  Below version 1 a product accepts one minor version of the platform
  (`requiredPlatformVersion`). A deployment that raises both lets a replica
  of the platform meet the product's other version for a moment. Then the
  product is off on this replica, as every product that does not fit, and the
  owner sees why. Once the version that fits answers, the product is back
  within seconds, long before the next regular read (`durations.manifestRefresh`).

  @operation:getProduct:200
  Scenario Outline: The product is off while its version for the <platform> platform answers, and back soon after
    Given a fresh installation
    And the product "notes" serves the manifest of its version for the <platform> platform
    And the service runs on that installation with the manifests read every "10m"
    And an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response value "/data/attributes/status" is "incompatible"
    And the response value "/data/attributes/statusReason" is "it needs platform <range>"
    When 5000 milliseconds pass
    And "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response value "/data/attributes/status" is "incompatible"
    When the product "notes" serves its manifest again
    Then "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme" until the response value "/data/attributes/status" is "available"
    Given the product "notes" is enabled for the organization "acme"
    When "alice" sends GET "/api/notes/anything" to tenant "acme"
    Then the response status is 200

    Examples:
      | platform | range   |
      | earlier  | ^0.1    |
      | later    | ^0.9999 |
