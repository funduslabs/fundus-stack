@replica
Feature: The setup section creates the tenant of a self-hosted installation
  A self-hosted installation configures `platform.setup` with the address of
  its one tenant, the name of its organisation and the email address of the
  first owner, and no operators. The first start creates the tenant after the
  migrations and invites the owner. Name and owner are used only then; the
  address is applied at every start, and a new address ends every session and
  token, because the issuer changes. The section changes only the tenant it
  created. The command `send-owner-invitation` sends the invitation again.

  Background:
    Given an empty database

  Scenario: The first start creates the tenant and invites its owner once
    When the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" got exactly 1 mail with the subject "You are invited to Acme Corp"
    When the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the database has 1 tenant
    And the outbox of tenant "acme" holds 1 "platform.tenant.created" event by the system with a time
    And "alice" got exactly 1 mail with the subject "You are invited to Acme Corp"

  @event:platform.tenant.created
  Scenario: Replicas that start together create one tenant and send one invitation
    When 3 replicas of the self-hosted installation start with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the database has 1 tenant
    And the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And the outbox of tenant "acme" holds 1 "platform.tenant.created" event by the system with a time
    And "alice" got exactly 1 mail with the subject "You are invited to Acme Corp"

  Scenario: A fresh installation can use an installed product without any manual step
    When the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And the tenant "acme" has 11 enabled products
    When "alice" accepts the invitation of the installation to "acme"
    And "alice" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 200
    And the response header "x-stub-product" is "notes"

  Scenario: A changed address moves the tenant and ends every session and token
    Given the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    And the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" accepts the invitation of the installation to "acme"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    And "alice" signed in the service account "robot" in "acme" with a new client secret
    And the application "mcp" is registered in "acme"
    And "alice" signed in to the application "mcp" with the scope "openid" in "acme"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 200
    When the self-hosted installation starts with the setup section:
      | address      | moved-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                      |
      | owner        | alice                          |
    Then the setup section created the tenant "acme" named "Acme Corp" at the address "moved-{scenario}.platform.test:{servicePort}"
    And the outbox of tenant "acme" is worked off
    And the outbox of tenant "acme" holds 1 "platform.tenant.updated" event by the system with a time
    And the outbox of tenant "acme" holds 1 "platform.session.revoked" event by the system with a time
    When "alice" takes the cookies of "acme-{scenario}.platform.test:{servicePort}" to the address "moved-{scenario}.platform.test:{servicePort}"
    And "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    Given "alice" signs in to "acme" again
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200

  Scenario: A changed name and owner have no effect
    Given the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    When the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Globex                        |
      | owner        | bob                           |
    Then the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And the database has 1 tenant
    And "bob" got exactly 0 mails with the subject "You are invited to Acme Corp"
    And "bob" got exactly 0 mails with the subject "You are invited to Globex"

  Scenario: An installation without the section creates no tenant
    When 1 replicas of the service without operators start on that database at the same time
    Then every replica becomes ready
    And the database has 0 tenants

  Scenario: The section leaves an installation that already has tenants alone
    Given a tenant "globex"
    And 1 replicas of the service start on that database at the same time
    And every replica becomes ready
    And the tenant "globex" is a tenant of the database too
    When the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the database has 1 tenant
    And "alice" got exactly 0 mails with the subject "You are invited to Acme Corp"
    When the server command "send-owner-invitation" runs in the installation
    Then the command fails and says "platform.setup has created no tenant"

  Scenario: The owner invitation is sent again with a command until the owner accepted it
    Given the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    And the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" got exactly 1 mail with the subject "You are invited to Acme Corp"
    When the server command "send-owner-invitation" runs in the installation
    Then the command succeeds and says "Sent the owner invitation of Acme Corp to {alice.email}."
    And "alice" got exactly 2 mails with the subject "You are invited to Acme Corp"
    When "alice" accepts the invitation of the installation to "acme"
    And the server command "send-owner-invitation" runs in the installation
    Then the command fails and says "its owner accepted it"
    When the server command "unknown" runs in the installation
    Then the command fails and says "Commands: reset-operator-access, reset-owner-access, send-owner-invitation"

  Scenario: The start goes on when the invitation cannot be mailed
    When the self-hosted installation starts without a mail server with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" got exactly 0 mails with the subject "You are invited to Acme Corp"
    When the server command "send-owner-invitation" runs in the installation
    Then the command fails and says "ECONNREFUSED"
    When the mail server of the installation answers again
    And the server command "send-owner-invitation" runs in the installation
    Then the command succeeds and says "Sent the owner invitation of Acme Corp"
    And "alice" got exactly 1 mail with the subject "You are invited to Acme Corp"

  Scenario: A tenant that was deleted for good is not created again
    When the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the database has 1 tenant
    Given the final deletion removed the tenant of the setup section
    When the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the database has 0 tenants
    And "alice" got exactly 1 mail with the subject "You are invited to Acme Corp"

  Scenario Outline: An invalid setup section stops the start: <problem>
    When the service is started with the setup section:
      | address      | <address>    |
      | organisation | Acme Corp    |
      | ownerEmail   | <ownerEmail> |
    Then the service did not start
    And its log says "Invalid configuration"
    And its log says "<message>"

    Examples:
      | problem                   | address            | ownerEmail        | message                  |
      | the operators' host name  | platform.test:4000 | owner@example.com | platform.setup.address   |
      | an address with a scheme  | https://acme.test  | owner@example.com | setup.address            |
      | no email address          | acme.test          | owner             | setup.ownerEmail         |
