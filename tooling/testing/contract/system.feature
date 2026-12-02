@contract
Feature: Contract: health, version and trace context
  Every service answers its health and version endpoints (ADR G-0013
  §2.6) as its `/_openapi.json` documents them, and continues the W3C
  trace context of a request, which OpenTelemetry exports where it is
  configured (ADR G-0011 §10).

  Background:
    Given the service is ready for the contract tests

  Scenario: The service is live
    When the contract tests send GET "/health/live"
    Then the response status is 200
    And the response value "/status" is "pass"
    And the response matches the documented schema

  Scenario: The service is ready
    When the contract tests send GET "/health/ready"
    Then the response status is 200
    And the response value "/status" is "pass"
    And the response matches the documented schema

  Scenario: The service names its build
    When the contract tests send GET "/version"
    Then the response status is 200
    And the response has the value "/name"
    And the response matches the documented schema

  Scenario: The service continues the trace of a request
    When the contract tests send GET "/version" with a trace context
    Then the response status is 200
    And the response continues the trace of the request
