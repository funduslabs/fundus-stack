@replica
Feature: A product that starts after the platform
  In an installation that starts as a whole, a replica of the platform can
  read the manifests before a product answers. Until it has the manifest the
  product is off on this replica, and an MCP client that sends its user there
  gets `invalid_target`, although other replicas know the product. So the
  replica does not wait for the next regular read (`durations.manifestRefresh`)
  but tries again within seconds.

  @operation:authorize:302 @operation:getProtectedResourceMetadata:200
  Scenario: A sign-in works soon after the product answers, long before the next regular read
    Given a fresh installation
    And the manifest of the product "notes" cannot be fetched
    And the service runs on that installation with the manifests read every "10m"
    And "olga" is signed in as an operator
    And "olga" created the tenant "acme"
    And the application "mcp" is registered in "acme"
    And I remember a PKCE verifier as "v"
    When I send GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&resource=http://{acme.host}/api/notes/mcp" to tenant "acme"
    Then the response status is 302
    And the redirect parameter "error" is "invalid_target"
    When the product "notes" serves its manifest again
    Then "olga" sends GET "/.well-known/oauth-protected-resource/api/notes/mcp" to tenant "acme" until the response value "/resource_name" is "Notes"
    When I send GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&resource=http://{acme.host}/api/notes/mcp" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://{acme.host}/sign-in"
