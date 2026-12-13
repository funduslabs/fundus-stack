Feature: Admins build teams and give them access in the console
  `module-platform` has organisation screens for teams, roles and
  permissions (ADR G-0012 §6.6). Admins create teams, add members and give
  a team a product's `<namespace>.use`, which its members then hold. The
  API enforces "no escalation" (`platform.manage_access` and every
  permission given); the screens show its refusals and offer no changes to
  members who may not make them. These scenarios open the host in a
  browser (jsdom) against the service; `notes` stands in for any product.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"

  Scenario: An owner creates a team
    When "alice" opens "/organization/teams" of tenant "acme" in the browser
    And I press "Create team" on the page
    And I fill in "Name" with "Platform" on the page
    And I press "Create team" in the dialog on the page
    Then the page shows the heading "Platform"
    And the page has no script errors
    When "alice" sends GET "/api/platform/v1/organization/teams?filter[search]=Platform" to tenant "acme"
    Then the response lists 1 resource

  Scenario: An owner adds a member to a team
    Given "alice" created the team "platform" in "acme"
    When "alice" opens "/organization/teams/{platform.id}" of tenant "acme" in the browser
    And I press "Add members" on the page
    And I check "bob" on the page
    And I press "Add" in the dialog on the page
    Then the page shows "1 member added to platform"
    And SpiceDB has the relationship "team:{platform.id}#member@user:{bob.id}"

  Scenario: An owner gives a team the use of a product, and its members can use it
    Given "alice" created the team "platform" in "acme"
    And "alice" added "bob" to the team "platform" in "acme"
    When "alice" opens "/organization/teams/{platform.id}" of tenant "acme" in the browser
    And I press "Assign permissions" on the page
    And I check the permission "notes.use" on the page
    And I press "Assign" in the dialog on the page
    Then the page shows "1 permission assigned"
    And the page has no script errors
    And SpiceDB has the relationship "tenant:{acme.id}#assigned_notes_use@team:{platform.id}#member"
    When "bob" opens "/" of tenant "acme" in the browser
    Then the page has the link "Open Notes" to "/notes"

  Scenario: An admin cannot give a permission they do not hold, and the screen says so
    Given the organization "acme" has the admin "carol"
    And "alice" created the team "platform" in "acme"
    When "carol" opens "/organization/teams/{platform.id}" of tenant "acme" in the browser
    And I press "Assign permissions" on the page
    And I check the permission "notes.use" on the page
    And I press "Assign" in the dialog on the page
    Then the page shows "You can only give access that you hold yourself."
    And SpiceDB has no relationship "tenant:{acme.id}#assigned_notes_use@team:{platform.id}#member"

  Scenario: A member without platform.manage_access is offered no assignment
    Given "alice" created the team "platform" in "acme"
    And "alice" gave the permission "platform.view_directory" to "bob" in "acme"
    And "alice" gave the permission "platform.view_access" to "bob" in "acme"
    When "bob" opens "/organization/teams/{platform.id}" of tenant "acme" in the browser
    Then the page shows the heading "platform"
    And the page shows "Permissions given directly, in addition to those of the roles."
    And the page has no control "Assign permissions"
    And the page has no control "Assign roles"
    And the page has no control "Add members"
    And the page has no script errors
