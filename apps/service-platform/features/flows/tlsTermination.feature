@replica
Feature: Issuers behind TLS termination
  TLS usually ends at an Ingress or proxy in front of the platform, which
  then asks over plain HTTP. A tenant's issuer, its metadata, the `iss`
  of its tokens and the links of its invitation mails therefore take the
  scheme of the public addresses (`platform.publicScheme`, `https` by
  default), never the scheme of the connection or a forwarded header.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the service runs with the public scheme "https"

  Scenario: The metadata of a request over HTTP names the https issuer
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response status is 200
    And the response value "/issuer" is "https://{acme.host}/"
    And the response value "/jwks_uri" is "https://{acme.host}/api/platform/v1/auth/oauth/jwks"
    And the response value "/token_endpoint" is "https://{acme.host}/api/platform/v1/auth/oauth/token"
    When I send GET "/.well-known/openid-configuration" to tenant "acme"
    Then the response status is 200
    And the response value "/issuer" is "https://{acme.host}/"
    And the response value "/authorization_endpoint" is "https://{acme.host}/api/platform/v1/auth/oauth/authorize"
    When I send GET "/.well-known/oauth-protected-resource/api/notes/mcp" to tenant "acme"
    Then the response status is 200
    And the response value "/resource" is "https://{acme.host}/api/notes/mcp"
    And the response value "/authorization_servers" is "[\"https://{acme.host}/\"]"

  Scenario: A token of a request over HTTP names the https issuer and is accepted
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the access token claim "iss" is "https://{acme.host}/"
    And I remember the response value "/access_token" as "credential"
    Given "notes" uses the bearer token "{credential}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{alice.id}" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200

  Scenario: A forwarded scheme does not change the issuer
    Given the request header "X-Forwarded-Proto" is "http"
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response status is 200
    And the response value "/issuer" is "https://{acme.host}/"

  Scenario: An invitation requested over HTTP links to the https address
    Given "alice" signs in to "acme" again
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And "carol" receives a mail with the subject "You are invited to acme"
    And the mail contains "https://{acme.host}/invitations/accept#token="
