Feature: Read a folder of the secret store
  Whoever holds a right on the folder reads it, with their own rights on it.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"

  @operation:getSecretFolder:200
  Scenario: An owner reads a folder with every right but reveal
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "payments"
    And the response value "/data/relationships/parent/data/id" is "{folder.root}"
    And the response value "/meta/rights/0" is "list"
    And the response value "/meta/rights/1" is "write"
    And the response value "/meta/rights/2" is "manage"
    And the response value "/meta/rights/3" is "use"
    And the response has no value "/meta/rights/4"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getSecretFolder:200
  Scenario: A right given to a team reaches its members
    Given "alice" created the team "backend" in "acme"
    And "alice" added "bob" to the team "backend" in "acme"
    And "alice" gave the team "backend" the right "reveal" on the folder "/" of "acme"
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/rights/0" is "list"
    And the response value "/meta/rights/1" is "reveal"
    And the response has no value "/meta/rights/2"

  @operation:getSecretFolder:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getSecretFolder:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getSecretFolder:404
  Scenario: An unknown folder is not found
    When "alice" sends GET "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getSecretFolder:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
