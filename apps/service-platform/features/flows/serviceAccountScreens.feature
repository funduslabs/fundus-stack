Feature: Admins manage service accounts and their client credentials in the console
  The organisation screens of `app-platform` let an admin with
  `platform.manage_service_accounts` create service accounts and their client
  secrets, revoke secrets and suspend accounts without calling the API by
  hand. A secret is shown once, when it is created. These scenarios open the built host in a browser (jsdom) against
  the running service and check the effect through the API.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: An admin creates a service account and a client secret, then revokes the secret
    When "alice" opens "/organization/service-accounts" of tenant "acme" in the browser
    And I press "Create service account" on the page
    And I fill in "Name" with "deploy pipeline" on the page
    And I press "Create" in the dialog on the page
    Then the page shows the heading "deploy pipeline"
    And the page shows "No client credentials"
    When I press "Create secret" on the page
    And I fill in "Name" with "ci" on the page
    And I press "Create secret" in the dialog on the page
    Then the page shows "This is the only time the secret is shown."
    When I press "Done" on the page
    Then the page shows "ci"
    When I press "Revoke ci" on the page
    And I press "Revoke" in the dialog on the page
    Then the page shows "ci was revoked."
    And the page shows "No client credentials"
    And the page has no script errors

  Scenario: Suspending an account stops its access tokens
    Given the organization "acme" has the service account "robot"
    When "alice" opens "/organization/service-accounts/{robot.id}" of tenant "acme" in the browser
    And I press "Suspend" on the page
    And I press "Suspend" in the dialog on the page
    Then the page has the control "Reactivate"
    When "robot" sends GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 401
    When I press "Reactivate" on the page
    Then the page shows "robot was reactivated."
    And the page has the control "Suspend"
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response value "/data/attributes/status" is "active"
    And the page has no script errors

  Scenario: A member without the permission does not see the screens
    Given the organization "acme" has the member "bob"
    When "bob" opens "/" of tenant "acme" in the browser
    Then the page shows the heading "Welcome, bob"
    And the page has no link to "/organization/service-accounts"
