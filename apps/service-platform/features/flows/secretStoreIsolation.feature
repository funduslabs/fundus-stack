Feature: Secret stores of organizations stay apart
  A user of one organization, on its own host and with its own session,
  reaches no folder, secret or right of another one: they are `404`, the
  same as missing ones, and lists leave them out. Nobody can be given a
  right on a folder of another organization.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And "alice" opened the secret store of "acme"
    And I remember the value "folder.root" as "acmeRoot"
    And "gary" opened the secret store of "globex"
    And "gary" created the secret folder "/payments" in "globex"
    And "gary" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "globex"
    And "gary" gave the user "gary" the right "reveal" on the folder "/payments" of "globex"

  Scenario Outline: Reading the secret store of another organization is not found
    When "alice" sends GET "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | path |
      | /api/platform/v1/secret-folders/{folder.payments} |
      | /api/platform/v1/secret-folders/{folder.payments}/secret-folders |
      | /api/platform/v1/secret-folders/{folder.payments}/secrets |
      | /api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants |
      | /api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants/{grant} |
      | /api/platform/v1/secrets/{DB_PASSWORD} |

  Scenario Outline: Changing the secret store of another organization is not found
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      <body>
      """
    When "alice" sends <method> "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | method | path | body |
      | PATCH | /api/platform/v1/secrets/{DB_PASSWORD} | { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "value": "stolen" } } } |
      | POST | /api/platform/v1/secret-folders/{folder.payments}/secrets | { "data": { "type": "secrets", "attributes": { "name": "STOLEN", "value": "stolen" } } } |
      | POST | /api/platform/v1/secret-folders/{folder.payments}/secret-folders | { "data": { "type": "secret-folders", "attributes": { "name": "stolen" } } } |
      | POST | /api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants | { "data": { "type": "secret-folder-grants", "attributes": { "right": "reveal" }, "relationships": { "principal": { "data": { "type": "users", "id": "{alice.id}" } } } } } |

  Scenario Outline: Deleting or revealing a secret of another organization is not found
    Given the request header "If-Match" is "*"
    When "alice" sends <method> "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"
    When "gary" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "globex"
    Then the response value "/meta/secret" is "test-value"

    Examples:
      | method | path |
      | POST | /api/platform/v1/secrets/{DB_PASSWORD}/reveal |
      | DELETE | /api/platform/v1/secrets/{DB_PASSWORD} |
      | DELETE | /api/platform/v1/secret-folders/{folder.payments} |
      | DELETE | /api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants/{grant} |

  Scenario: Lists leave out the other organization, and its people get no right here
    When "alice" sends GET "/api/platform/v1/secrets" to tenant "acme"
    Then the response lists nothing of the other organization
    When "alice" sends GET "/api/platform/v1/secret-folders" to tenant "acme"
    Then the response value "/data/0/id" is "{acmeRoot}"
    And the response has no value "/data/1"
    Given the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "list" }, "relationships": { "principal": { "data": { "type": "users", "id": "{gary.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{acmeRoot}/secret-folder-grants" to tenant "acme"
    Then the response status is 422
    And the response is the error "grantee_unknown"
