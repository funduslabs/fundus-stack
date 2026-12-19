Feature: Change, switch on or switch off a local module
  A user with `platform.develop_modules` changes the address of a local module
  or switches it on and off, with the ETag they last read. The slug never
  changes, and a local module of another user is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "platform.develop_modules" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And I remember the response value "/data/id" as "module"
    And I remember the response header "ETag" as "etag"

  @operation:updateLocalModule:200
  Scenario: A user changes the address
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "url": "https://127.0.0.1:4173" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/url" is "https://127.0.0.1:4173"
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:updateLocalModule:200
  Scenario: A module is switched off and on again
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "isEnabled": false } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "false"
    And I remember the response header "ETag" as "off"
    Given the request header "If-Match" is "{off}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "isEnabled": true } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "true"

  @operation:updateLocalModule:200
  Scenario: The slug is not changed
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "slug": "x-other", "isEnabled": false } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/slug" is "x-invoices"

  @operation:updateLocalModule:200
  Scenario: Nothing changed keeps the ETag
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "url": "http://localhost:5173" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response header "ETag" is "{etag}"

  @operation:updateLocalModule:422
  Scenario: An address that is not on the developer's machine is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "url": "http://example.com:5173" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

  @operation:updateLocalModule:400
  Scenario: A text that is no URL is a bad request
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "url": "localhost" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:updateLocalModule:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "isEnabled": false } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateLocalModule:428
  Scenario: A change without If-Match is refused
    Given the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "isEnabled": false } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateLocalModule:404
  Scenario: An unknown local module is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "01900000-000f-7756-8e6b-6e6f776e0000", "attributes": { "isEnabled": false } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:updateLocalModule:404
  Scenario: The local module of another user is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "isEnabled": false } } }
      """
    When "alice" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:updateLocalModule:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "carl"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "isEnabled": false } } }
      """
    When "carl" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:updateLocalModule:401
  Scenario: Without a session nobody changes it
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "isEnabled": false } } }
      """
    When I send PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateLocalModule:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "isEnabled": false } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
