@contract
Feature: Contract: health, version and trace context
  Every service answers its health and version operations (`getLiveness`, `getReadiness`, `getVersion`, at
  `/api/<slug>/v<N>/health/live`, `…/health/ready` and `…/version`) as its OpenAPI document documents them, and
  continues the W3C trace context of a request, which OpenTelemetry exports where it is configured.

  Background:
    Given the service is ready for the contract tests

  Scenario: The service is live
    When the contract tests call "getLiveness"
    Then the response status is 200
    And the response value "/data/attributes/status" is "pass"
    And the response matches the documented schema

  Scenario: The service is ready
    When the contract tests call "getReadiness"
    Then the response status is 200
    And the response value "/data/attributes/status" is "pass"
    And the response matches the documented schema

  Scenario: The service names its build
    When the contract tests call "getVersion"
    Then the response status is 200
    And the response has the value "/data/attributes/name"
    And the response matches the documented schema

  Scenario: The service continues the trace of a request
    When the contract tests call "getVersion" with a trace context
    Then the response status is 200
    And the response continues the trace of the request
