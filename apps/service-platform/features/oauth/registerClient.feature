Feature: Register an application (Dynamic Client Registration)
  Open registration (RFC 7591) without an initial access token, so MCP
  clients register themselves. The registration becomes an `active`
  application of the organization; a confidential client gets its secret
  once, and only its hash is stored.

  Background:
    Given an organization "acme" with the owner "alice"
    And the request header "Content-Type" is "application/json"

  @operation:registerClient:201
  @event:platform.application.registered
  Scenario: A public client registers with defaults
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.application.registered"
    And the request body is:
      """
      { "client_name": "Claude", "redirect_uris": ["http://127.0.0.1/callback", "com.example.app:/oauth"], "software_id": "claude-desktop", "software_version": "1.2" }
      """
    When I send POST "/api/platform/v1/auth/oauth/register" to tenant "acme"
    Then the response status is 201
    And the response header "Cache-Control" is "no-store"
    And the response value "/client_id" matches "^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$"
    And the response value "/token_endpoint_auth_method" is "none"
    And the response value "/grant_types" is "[\"authorization_code\",\"refresh_token\"]"
    And the response value "/software_id" is "claude-desktop"
    And the response has no value "/client_secret"
    And the response matches the documented schema
    And I remember the response value "/client_id" as "claude"
    And the webhook receiver receives a delivery of "platform.application.registered" whose "/data/applicationId" is "{claude}"

  @operation:registerClient:201
  Scenario: A confidential client gets its secret once
    Given the request body is:
      """
      { "client_name": "Portal", "redirect_uris": ["https://portal.example.com/callback"], "token_endpoint_auth_method": "client_secret_basic", "logo_uri": "https://portal.example.com/logo.png", "client_uri": "https://portal.example.com", "scope": "openid email" }
      """
    When I send POST "/api/platform/v1/auth/oauth/register" to tenant "acme"
    Then the response status is 201
    And the response value "/client_secret" matches "^fcs_"
    And the response value "/client_secret_expires_at" is "0"
    And the response value "/scope" is "openid email"
    And the response matches the documented schema

  @operation:registerClient:201
  Scenario: A client with a public key gets no secret
    Given the request body is:
      """
      { "client_name": "Signer", "redirect_uris": ["https://portal.example.com/callback"], "token_endpoint_auth_method": "private_key_jwt", "jwks": { "keys": [ { "kty": "EC", "crv": "P-256", "x": "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU", "y": "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0" } ] } }
      """
    When I send POST "/api/platform/v1/auth/oauth/register" to tenant "acme"
    Then the response status is 201
    And the response value "/token_endpoint_auth_method" is "private_key_jwt"
    And the response value "/jwks/keys/0/kty" is "EC"
    And the response has no value "/client_secret"
    And the response matches the documented schema

  @operation:registerClient:400
  Scenario Outline: Client keys that cannot be registered (<case>)
    Given the request body is:
      """
      { "client_name": "Bad", "redirect_uris": ["https://app.example.com/callback"], <members> }
      """
    When I send POST "/api/platform/v1/auth/oauth/register" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_client_metadata"

    Examples:
      | case                 | members                                                                                                                                   |
      | no key at all        | "token_endpoint_auth_method": "private_key_jwt"                                                                                             |
      | both keys and URL    | "token_endpoint_auth_method": "private_key_jwt", "jwks": { "keys": [ { "kty": "EC" } ] }, "jwks_uri": "https://app.example.com/jwks"        |
      | a private key        | "token_endpoint_auth_method": "private_key_jwt", "jwks": { "keys": [ { "kty": "EC", "d": "secret" } ] }                                     |
      | a symmetric key      | "token_endpoint_auth_method": "private_key_jwt", "jwks": { "keys": [ { "kty": "oct", "k": "secret" } ] }                                    |
      | a loopback address   | "token_endpoint_auth_method": "private_key_jwt", "jwks_uri": "https://127.0.0.1/jwks"                                                      |
      | a metadata address   | "token_endpoint_auth_method": "private_key_jwt", "jwks_uri": "https://169.254.169.254/jwks"                                                |
      | no http URL          | "token_endpoint_auth_method": "private_key_jwt", "jwks_uri": "ftp://app.example.com/jwks"                                                  |
      | another method       | "token_endpoint_auth_method": "client_secret_jwt" |

  @operation:registerClient:400
  Scenario Outline: A redirect URI that cannot be registered (<case>)
    Given the request body is:
      """
      { "client_name": "Bad", "redirect_uris": ["<uri>"] }
      """
    When I send POST "/api/platform/v1/auth/oauth/register" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_redirect_uri"
    And the response matches the documented schema

    Examples:
      | case                   | uri                                  |
      | plain http             | http://app.example.com/callback      |
      | a fragment             | https://app.example.com/callback#top |
      | a wildcard             | https://*.example.com/callback       |
      | no URI at all          | callback                             |

  @operation:registerClient:400
  Scenario Outline: Other metadata that cannot be registered (<case>)
    Given the request body is:
      """
      { "client_name": "Bad", "redirect_uris": ["https://app.example.com/callback"], <member> }
      """
    When I send POST "/api/platform/v1/auth/oauth/register" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_client_metadata"

    Examples:
      | case                        | member                                          |
      | client credentials          | "grant_types": ["client_credentials"]           |
      | no authorization code grant | "grant_types": ["refresh_token"]                |
      | an http logo                | "logo_uri": "http://app.example.com/logo.png"   |
      | a non-identity scope        | "scope": "openid admin"                         |

  @operation:registerClient:429
  Scenario: Registration is rate-limited per client address
    Given I have used up my rate limit
    And the request body is:
      """
      { "client_name": "Spam", "redirect_uris": ["https://app.example.com/callback"] }
      """
    When I send POST "/api/platform/v1/auth/oauth/register" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
