Feature: Server commands give a locked-out owner or operator their access back
  The owner of a self-hosted installation has no operator to reset the access,
  and an operator without authenticator app and recovery codes has no other
  way back (architecture note Authentication, Locked out). Two commands in the
  image of the platform restore it with the configuration of the installation,
  only with access to the server, never over the network:

  - `reset-owner-access <email> [<tenant slug>]` deletes the authenticator apps
    and recovery codes of the owner with the address and ends their sessions,
    or invites the address as a new owner when no user has it; without a slug
    it works on the tenant of `platform.setup`. It shares the code with the
    reset of operators and reports `platform.tenant.owner_access_reset` in
    the tenant.
  - `reset-operator-access <email>` deletes the authenticator apps and
    recovery codes of an operator of `platform.operators`, ends their sessions
    and reports `platform.operator.access_reset`.

  Every use emits its event by the system, also a repeated one, which changes
  nothing more. The commands print what they did and no secret, and refuse
  an address that is no owner or no configured operator.

  @replica
  Scenario: The owner of a self-hosted installation signs in with an email code after the reset
    Given an empty database
    And the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                                   |
      | owner        | alice                                       |
    And the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" accepts the invitation of the installation to "acme"
    When the server command "reset-owner-access {alice.email}" runs in the installation
    Then the command succeeds and says "Reset the access of {alice.email} to Acme Corp"
    And the outbox of tenant "acme" holds 1 "platform.tenant.owner_access_reset" event by the system with a time
    And the outbox of tenant "acme" holds 1 "platform.session.revoked" event by the system with a time
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    Given "alice" signs in to "acme" again
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    When the server command "reset-owner-access {alice.email}" runs in the installation
    Then the command succeeds and says "Reset the access of {alice.email} to Acme Corp"
    And the outbox of tenant "acme" holds 2 "platform.tenant.owner_access_reset" events by the system with a time

  Scenario: An owner who lost the authenticator app enrols a new one after the reset
    Given an organization "acme" that requires MFA with the owner "alice"
    When the server command "reset-owner-access {alice.email} {acme.slug}" runs in the installation
    Then the command succeeds and says "deleted 1 authenticator apps with their recovery codes and ended every session"
    And the outbox of tenant "acme" holds 1 "platform.tenant.owner_access_reset" event by the system with a time
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    Given I started a sign-in of "alice" to tenant "acme"
    And I verified the emailed code of "alice" at tenant "acme"
    Then the response value "/data/attributes/status" is "mfa_enrollment_required"
    When the server command "reset-owner-access {alice.email} {acme.slug}" runs in the installation
    Then the command succeeds and says "deleted 0 authenticator apps"
    And the outbox of tenant "acme" holds 2 "platform.tenant.owner_access_reset" events by the system with a time

  Scenario: An address without a user is invited as a new owner, once however often the command runs
    Given an organization "acme" with the owner "alice"
    When the server command "reset-owner-access nora.{scenario}@mail.test {acme.slug}" runs in the installation
    Then the command succeeds and says "Invited nora.{scenario}@mail.test as a new owner of acme"
    And "nora" receives a mail with the subject "You are invited to acme"
    And the mail contains "https://{acme.host}/invitations/accept#token="
    And the command printed no token of that mail
    When the server command "reset-owner-access nora.{scenario}@mail.test {acme.slug}" runs in the installation
    Then the command succeeds and says "Invited nora.{scenario}@mail.test as a new owner of acme"
    And the tenant "acme" has 1 open invitation of "nora"
    And the outbox of tenant "acme" holds 2 "platform.tenant.owner_access_reset" events by the system with a time

  Scenario: The owner reset refuses a user who is no owner, an unknown tenant and a wrong call
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    When the server command "reset-owner-access {bob.email} {acme.slug}" runs in the installation
    Then the command fails and says "The user with this address is no active owner of the tenant."
    When the server command "reset-owner-access {alice.email} unknown-{scenario}" runs in the installation
    Then the command fails and says "No tenant has the slug"
    When the server command "reset-owner-access {alice.email}" runs in the installation
    Then the command fails and says "platform.setup has created no tenant"
    When the server command "reset-owner-access" runs in the installation
    Then the command fails and says "Usage: reset-owner-access <email> [<tenant slug>]"
    When the server command "reset-owner-access no-address {acme.slug}" runs in the installation
    Then the command fails and says "Usage: reset-owner-access"
    And the outbox of tenant "acme" holds no "platform.tenant.owner_access_reset" event

  @event:platform.operator.access_reset
  Scenario: An operator without authenticator app enrols a new one after the reset
    Given "olga" is signed in as an operator
    And the operator "olga" has an open session, an authenticator app and recovery codes
    When the server command "reset-operator-access {olga.email}" runs in the installation
    Then the command succeeds and says "Reset the access of the operator {olga.email}: deleted 1 authenticator apps with their recovery codes"
    And the operator "olga" has no open session, no authenticator app and no recovery code
    And the outbox of the operators holds 1 "platform.operator.access_reset" event about "olga" by the system
    When "olga" sends GET "/api/platform/v1/tenants"
    Then the response status is 401
    When the server command "reset-operator-access {olga.email}" runs in the installation
    Then the command succeeds and says "deleted 0 authenticator apps with their recovery codes and ended 0 sessions"
    And the outbox of the operators holds 2 "platform.operator.access_reset" events about "olga" by the system
    Given "olga" signs in as an operator again and enrols a new authenticator app
    When "olga" sends GET "/api/platform/v1/tenants"
    Then the response status is 200

  Scenario: The operator reset refuses an address that is no configured operator and a wrong call
    Given an organization "acme" with the owner "alice"
    When the server command "reset-operator-access {alice.email}" runs in the installation
    Then the command fails and says "is no operator of platform.operators"
    When the server command "reset-operator-access" runs in the installation
    Then the command fails and says "Usage: reset-operator-access <email>"
