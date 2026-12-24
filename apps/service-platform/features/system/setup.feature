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
    Given a fresh installation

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
    Then the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" got exactly 1 mail with the subject "You are invited to Acme Corp"

  @event:platform.tenant.created
  Scenario: Replicas that start together create one tenant and send one invitation
    When 3 replicas of the self-hosted installation start with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" got exactly 1 mail with the subject "You are invited to Acme Corp"

  Scenario: A fresh installation can use an installed product without any manual step
    When the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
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
    When "alice" takes the cookies of "acme-{scenario}.platform.test:{servicePort}" to the address "moved-{scenario}.platform.test:{servicePort}"
    And "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme" until the response value "/errors/0/status" is "401"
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
    And "bob" got exactly 0 mails with the subject "You are invited to Acme Corp"
    And "bob" got exactly 0 mails with the subject "You are invited to Globex"
    When "alice" accepts the invitation of the installation to "acme"
    And "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response value "/data/attributes/name" is "Acme Corp"

  Scenario: An installation without the section creates no tenant
    When 1 replicas of the service without operators start on that database at the same time
    Then every replica becomes ready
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
    Then the command succeeds and says "Queued the owner invitation of Acme Corp to {alice.email} for the mail service."
    And "alice" got exactly 2 mails with the subject "You are invited to Acme Corp"
    When "alice" accepts the invitation of the installation to "acme"
    And the server command "send-owner-invitation" runs in the installation
    Then the command fails and says "its owner accepted it"
    When the server command "unknown" runs in the installation
    Then the command fails and says "Commands: reset-operator-access, reset-owner-access, send-owner-invitation"

  Scenario: The owner invitation waits until the mail service starts
    When the self-hosted installation starts before its mail service with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                     |
      | owner        | alice                         |
    Then the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" got exactly 0 mails with the subject "You are invited to Acme Corp"
    When the mail service of the installation starts
    Then "alice" got exactly 1 mail with the subject "You are invited to Acme Corp"
    When "alice" accepts the invitation of the installation to "acme"
    And "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response value "/data/attributes/name" is "Acme Corp"

  Scenario: The tenant of the setup section cannot have an address below the domain of the demos
    When the service is started with the setup section:
      | address      | acme.demos.test    |
      | organisation | Acme Corp          |
      | ownerEmail   | owner@example.com  |
      | demoDomain   | demos.test         |
    Then the service did not start
    And its log says "Invalid configuration"
    And its log says "platform.setup.address may not be below platform.demos.baseDomain"

  Scenario: The tenant of the setup section cannot have the address of a service
    When the service is started with the setup section:
      | address        | api.acme.test:3000 |
      | organisation   | Acme Corp          |
      | ownerEmail     | owner@example.com  |
      | serviceAddress | api.acme.test      |
    Then the service did not start
    And its log says "platform.setup.address is one of platform.reservedHosts or platform.serviceAddresses"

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
