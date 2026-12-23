Feature: Enter a local module
  A user with `platform.develop_modules` (owners for now) enters a module they
  run on their own machine: a slug and an address with the host `localhost` or
  `127.0.0.1` and a port. The module belongs to this user alone and replaces
  the registered module with the same slug, or adds a new one, only for them.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "platform.develop_modules" to "bob" in "acme"

  @smoke @operation:createLocalModule:201
  Scenario: A user enters a local module
    Given the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 201
    And the response value "/data/type" is "local-modules"
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response value "/data/attributes/url" is "http://localhost:5173"
    And the response value "/data/attributes/isEnabled" is "true"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:createLocalModule:201
  Scenario: A local module may replace a product and may be switched off from the start
    Given the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "notes", "url": "https://127.0.0.1:4173", "isEnabled": false } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/isEnabled" is "false"

  @operation:createLocalModule:201
  Scenario: Two users may enter the same slug
    Given the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 201

  @operation:createLocalModule:201 @operation:createLocalModule:409
  Scenario: A slug the user already has is a conflict
    Given the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 409
    And the response is the error "local_module_slug_taken"
    And the error source pointer is "/data/attributes/slug"
    And the response matches the documented schema

  @operation:createLocalModule:400
  Scenario Outline: A slug that is no name is refused
    Given the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "<slug>", "url": "http://localhost:5173" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source pointer is "/data/attributes/slug"
    And the response matches the documented schema

    Examples:
      | slug       |
      | platform   |
      | X-Invoices |
      | x_invoices |
      | -x         |
      | x-in voice |

  @operation:createLocalModule:422
  Scenario Outline: An address that is not on the developer's machine is refused
    Given the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "<url>" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

    Examples:
      | url                                  |
      | http://example.com:5173              |
      | http://localhost                     |
      | http://localhost.example.com:5173    |
      | http://192.168.0.10:5173             |
      | http://[::1]:5173                    |
      | ftp://localhost:5173                 |
      | http://localhost:5173/app            |
      | http://bob:secret@localhost:5173     |
      | http://localhost:5173/?key=1         |
      | http://localhost:5173/#top           |

  @operation:createLocalModule:400
  Scenario: A text that is no URL is a bad request
    Given the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "localhost" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/url"

  @operation:createLocalModule:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "carl"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    When "carl" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createLocalModule:401
  Scenario: Without a session nobody enters a local module
    Given the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    When I send POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:createLocalModule:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
