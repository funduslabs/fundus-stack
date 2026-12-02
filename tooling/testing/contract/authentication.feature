@contract
Feature: Contract: no operation answers without valid credentials
  Every operation of the service's `/_openapi.json` that states a security
  requirement refuses a request without valid credentials with `401`
  before it reads anything (ADR G-0011 §12): without any, with a malformed
  bearer token, and with a JWT signed by a key the service never trusted.
  For a product, this is every route without a valid platform JWT.

  Background:
    Given the service is ready for the contract tests

  Scenario: Requests without credentials are unauthenticated
    When every operation that requires credentials is called without credentials
    Then every one of them answered 401

  Scenario: A malformed bearer token is unauthenticated
    When every operation that requires credentials is called with the bearer token "not-a-token"
    Then every one of them answered 401

  Scenario: A JWT signed by an unknown key is unauthenticated
    When every operation that requires credentials is called with a JWT signed by an unknown key
    Then every one of them answered 401
