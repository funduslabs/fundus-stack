Feature: Admins manage users, invitations and the organization in the console
  The host `module-platform` has the organization's own screens (ADR G-0011
  §9): the users with their invitations, one user with their
  authenticator apps, sessions and tokens, and the organization's
  settings. Admins with `platform.manage_users` invite, deactivate,
  delete and reset; members with `platform.view_directory` see the users
  read-only, and what the API does not show them is not on the page. These
  scenarios use the built host in a browser (jsdom) against the service.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: An admin invites someone and revokes the invitation
    When "alice" opens "/organization/users" of tenant "acme" in the browser
    Then the page shows the heading "Users"
    And the page has the link "bob" to "/organization/users/{bob.id}"
    When I press "Invite user" on the page
    And I fill in "Email" with "carol.{scenario}@mail.test" on the page
    And I press "Send invitation" in the dialog on the page
    Then the page shows "Invitation sent to carol.{scenario}@mail.test"
    And "carol" receives a mail with the subject "You are invited to acme"
    When I press "Revoke the invitation to carol.{scenario}@mail.test" on the page
    And I press "Revoke" in the dialog on the page
    Then the page shows "No pending invitations."
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[status]=pending" to tenant "acme"
    Then the response lists 0 resources
    And the page has no script errors

  Scenario: An address that is already invited is refused at the field
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    When "alice" opens "/organization/users" of tenant "acme" in the browser
    And I press "Invite user" on the page
    And I fill in "Email" with "carol.{scenario}@mail.test" on the page
    And I press "Send invitation" in the dialog on the page
    Then the page shows "This address already has a pending invitation."

  Scenario: An admin deactivates and reactivates a user
    When "alice" opens "/organization/users/{bob.id}" of tenant "acme" in the browser
    Then the page shows the heading "bob"
    And the page shows "Sessions"
    When I press "Deactivate" on the page
    And I press "Deactivate" in the dialog on the page
    Then the page shows "bob deactivated"
    And the page shows "Deactivated"
    When I press "Reactivate" on the page
    Then the page shows "bob reactivated"
    And the page shows "Active"
    And the page has no script errors

  Scenario: An admin signs a user out everywhere
    When "alice" opens "/organization/users/{bob.id}" of tenant "acme" in the browser
    And I press "Sign out everywhere" on the page
    And I press "Sign out everywhere" in the dialog on the page
    Then the page shows "bob signed out everywhere"
    And the page shows "Not signed in anywhere."
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  Scenario: An admin deletes a user
    When "alice" opens "/organization/users/{bob.id}" of tenant "acme" in the browser
    And I press "Delete user" on the page
    And I press "Delete user" in the dialog on the page
    Then the page shows "bob deleted"
    And the page shows the heading "Users"
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 404

  Scenario: An admin resets the authenticator app of a user who lost it
    Given an organization "globex" that requires MFA with the owner "dave"
    And the organization "globex" has the member "erin"
    When "dave" opens "/organization/users/{erin.id}" of tenant "globex" in the browser
    And I press "Reset the authenticator app Test authenticator" on the page
    And I press "Reset" in the dialog on the page
    Then the page shows "Authenticator app of erin reset"
    And the page shows "No authenticator app set up."
    When "dave" sends GET "/api/platform/v1/organization/users/{erin.id}/mfa" to tenant "globex"
    Then the response lists 0 resources

  Scenario: A member sees the users read-only
    When "bob" opens "/organization/users" of tenant "acme" in the browser
    Then the page shows the heading "Users"
    And the page has the link "alice" to "/organization/users/{alice.id}"
    And the page has no control "Invite user"
    And the page does not show "Pending invitations"
    When "bob" opens "/organization/users/{alice.id}" of tenant "acme" in the browser
    Then the page shows the heading "alice"
    And the page has no control "Deactivate"
    And the page has no control "Delete user"
    And the page does not show "Sessions"
    And the page has no script errors

  Scenario: An admin changes the organization's settings
    When "alice" opens "/organization/settings" of tenant "acme" in the browser
    Then the page shows the heading "Organization settings"
    When I fill in "Name" with "Acme Corp" on the page
    And I press "German" on the page
    And I press "Require an authenticator app" on the page
    And I press "Save changes" on the page
    Then the page shows "Settings saved"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response value "/data/attributes/name" is "Acme Corp"
    And the response value "/data/attributes/defaultLocale" is "de"
    And the response value "/data/attributes/settings/security/mfaRequired" is "true"
    And the page has no script errors

  Scenario: A member sees the organization's settings read-only
    When "bob" opens "/organization/settings" of tenant "acme" in the browser
    Then the page shows "Only administrators of the organization can change these settings."
    And the field "Name" on the page is read-only
    And the page has no control "Save changes"
    And the page has no link to "/organization/settings"
