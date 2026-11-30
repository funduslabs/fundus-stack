Feature: Operations that are not built yet
  An operation of the API document without its own handler answers 501
  after its request passed validation. The coverage gate reports these
  operations as pending. Replace a scenario here when its operation is built.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: A JSON:API operation that is not built answers 501
    When "alice" sends GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 501
    And the response is the error "not_implemented"

  Scenario: A discovery document that is not built answers 501
    When I send GET "/.well-known/openid-configuration" to tenant "acme"
    Then the response status is 501
