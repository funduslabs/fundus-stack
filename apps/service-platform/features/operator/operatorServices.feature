Feature: Reach a service of the operators on the operator address
  `platform.operatorServices` lists the services operators reach on the
  operator address besides the platform, such as `service-operator`. The
  gateway forwards `/api/<slug>/…` there to the service with the operator's
  JWT for its slug: `aud` the slug, no `tenantId`, the operator address as
  `iss`. The token exchange issues an operator's JWT only for `platform` and
  for these slugs, and the platform admits a call only with an operator's JWT
  for exactly that slug. The test installation lists `operator`, served by
  the stub product.

  Background:
    Given "olga" is signed in as an operator

  @smoke
  Scenario: An operator reaches a service of the operators with a JWT for that service alone
    When "olga" sends GET "/api/operator/v1/tenants?after=abc"
    Then the response status is 200
    And the stub product received GET "/operator/v1/tenants?after=abc" with a valid platform JWT
    And the platform JWT claim "aud" is "operator"
    And the platform JWT claim "sub" is "{olga.operatorId}"
    And the stub product request has no header "cookie"
    And I remember the platform JWT as "operatorJwt"
    Given the request header "Authorization" is "Bearer {operatorJwt}"
    When I send GET "/api/platform/v1/tenants"
    Then the response status is 401

  Scenario: A slug that is no service of the operators is not found on the operator address
    When "olga" sends GET "/api/reports/v1/tenants"
    Then the response status is 404
    When "olga" sends GET "/api/notes/items"
    Then the response status is 404
    When "olga" sends GET "/api/x-billing/v1/items"
    Then the response status is 404
    When "olga" sends GET "/api/operator/v1/proxy/crm/items"
    Then the response status is 404
    And the stub product received no request below "/notes/"
    And the stub product received no request below "/operator/"

  Scenario: Without an operator's session a service of the operators is not reached
    When I send GET "/api/operator/v1/tenants"
    Then the response status is 401
    And the stub product received no request below "/operator/"

  Scenario: A user of a tenant does not reach a service of the operators
    Given an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/operator/v1/tenants" to tenant "acme"
    Then the response status is 404
    And the stub product received no request below "/operator/"
