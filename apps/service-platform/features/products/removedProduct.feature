@replica
Feature: A product removed from the installation
  Once no replica lists a product in `platform.products` any more, the
  platform deletes what it stores about it: that it is enabled, its
  permissions in roles and given directly, and its relationships in
  SpiceDB, which refuses a schema without relations that are still used. A
  product that is listed keeps everything, also while it cannot be reached.

  Background:
    Given a fresh installation
    And the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | acme                                        |
      | owner        | alice                                       |
    And the setup section created the tenant "acme" named "acme" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" accepts the invitation of the installation to "acme"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And "alice" created the role "writers" with the permissions "notes.use, notes.edit, platform.manage_teams" in "acme"
    And "alice" gave the role "writers" to "bob" in "acme"
    And "alice" gave the permission "notes.use" to "carol" in "acme"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "create", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "owner", "subject": "user:{bob.id}" } }
      ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    And the response status is 201

  Scenario: The platform starts without the product and keeps nothing of it
    When the self-hosted installation starts without the product "notes" with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | acme                                        |
      | owner        | alice                                       |
    And "alice" sends GET "/api/platform/v1/organization/roles/{writers.id}" to tenant "acme" until the response value "/data/relationships/permissions/data/0/id" is "platform.manage_teams"
    And "alice" sends GET "/api/platform/v1/organization/users/{carol.id}/relationships/permissions" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources
    When "bob" sends GET "/api/notes/anything" to tenant "acme"
    Then the response status is 404
    When "alice" sends GET "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 200
    # With the product again, the API shows its relationships: only what the platform enables by itself.
    When the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | acme                                        |
      | owner        | alice                                       |
    Then the organization "acme" lists the relationship "tenant:{acme.id}#enabled_notes@product:notes"
    And the organization "acme" lists the relationship "role:{writers.id}#platform_manage_teams@user:*"
    And the organization "acme" lists no relationship "role:{writers.id}#notes_use@user:*"
    And the organization "acme" lists no relationship "role:{writers.id}#notes_edit@user:*"
    And the organization "acme" lists no relationship "tenant:{acme.id}#assigned_notes_use@user:{carol.id}"
    And the organization "acme" lists no relationship "notes/notebook:nbk_{scenario}#owner@user:{bob.id}"

  Scenario: A listed product that cannot be reached keeps everything when another one is removed
    When the manifest of the product "notes" cannot be fetched
    And the self-hosted installation starts without the product "wiki" with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | acme                                        |
      | owner        | alice                                       |
    And 5000 milliseconds pass
    Then the organization "acme" lists the relationship "role:{writers.id}#notes_edit@user:*"
    And the organization "acme" lists the relationship "tenant:{acme.id}#assigned_notes_use@user:{carol.id}"
    And the organization "acme" lists the relationship "notes/notebook:nbk_{scenario}#owner@user:{bob.id}"
    When "bob" sends GET "/api/notes/anything" to tenant "acme"
    Then the response status is 200

  Scenario: The product stays while an earlier replica still lists it
    When a replica without the product "notes" joins the self-hosted installation with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | acme                                        |
      | owner        | alice                                       |
    And 5000 milliseconds pass
    Then the organization "acme" lists the relationship "role:{writers.id}#notes_edit@user:*"
    And the organization "acme" lists the relationship "notes/notebook:nbk_{scenario}#owner@user:{bob.id}"
    When the earlier replica of the installation stops
    Then "alice" sends GET "/api/platform/v1/organization/roles/{writers.id}" to tenant "acme" until the response value "/data/relationships/permissions/data/0/id" is "platform.manage_teams"
