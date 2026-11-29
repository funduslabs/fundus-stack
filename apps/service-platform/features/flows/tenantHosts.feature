Feature: Tenant hosts
  The tenant comes from the `Host` header: `<slug>.<baseDomain>` is a
  tenant host, `baseDomain` the base host without a tenant. An operation is
  answered only on the hosts its `servers` list; an unknown tenant or host
  is a 404 before authentication.

  Scenario: A tenant host of an existing tenant reaches the operation
    Given an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 501

  Scenario: A tenant host without a tenant is not found
    Given a tenant "acme"
    And the request header "Host" is "nobody-{scenario}.platform.test"
    When I send GET "/api/platform/v1/organization"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A tenant operation is not found on the base host
    When I send GET "/api/platform/v1/organization"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: An operator operation is not found on a tenant host
    Given a tenant "acme"
    When I send GET "/api/platform/v1/tenants" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: An operator operation reaches the base host
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/tenants"
    Then the response status is 200

  Scenario: A host outside the installation is not found
    Given the request header "Host" is "example.org"
    When I send GET "/api/platform/v1/auth/sign-ins/sgn_abc123"
    Then the response status is 404
    And the response is the error "not_found"
