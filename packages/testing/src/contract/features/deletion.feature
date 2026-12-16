@contract @deletion
Feature: Contract: the service deletes for good what the platform asks it to
  The platform deletes nothing a service holds: it delivers
  `platform.tenant.purge_due` when a tenant is deleted for good, and
  `platform.product.purge_due` when the data of a disabled product is, and
  removes its own part only once the services have confirmed. A service
  deletes all it holds of that tenant, then confirms. It deletes nothing for
  the event of another product, or for one that arrives when no such deletion
  runs any more.

  Background:
    Given the service is ready for the contract tests
    And the service holds data of two organizations

  Scenario Outline: A deletion takes all data of its tenant, and no other's
    When the platform asks the service to delete "<what>" of the first organization
    Then the service accepted every delivery
    And the service holds no data of the first organization
    And the service holds the data of the second organization as before
    And the service confirmed the deletion for the first organization: yes
    When the platform delivers that deletion again
    Then the service accepted every delivery
    And the service holds the data of the second organization as before

    Examples:
      | what               |
      | its tenant         |
      | the product's data |

  Scenario: The deletion of another product's data deletes nothing
    When the platform delivers the deletion of another product's data of the first organization
    Then the service accepted every delivery
    And the service holds the data of the first organization as before
    And the service confirmed the deletion for the first organization: no

  Scenario: A deletion of the product's data that no longer runs deletes nothing
    When the platform delivers a deletion of the product's data of the first organization that does not run any more
    Then the service accepted every delivery
    And the service holds the data of the first organization as before

  Scenario: A tenant the platform has removed already loses its data all the same
    When the platform delivers the deletion of the tenant of the first organization after removing it
    Then the service accepted every delivery
    And the service holds no data of the first organization
    And the service holds the data of the second organization as before
