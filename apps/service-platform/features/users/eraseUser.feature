Feature: Erase the personal data of a user
  Deleting a user leaves its address in no table. History keeps naming the
  user by its id. Sessions and sign-ins are deleted for everybody once they
  have been expired for `durations.sessionRetention`.

  Scenario: The former address of a deleted user is in no table
    Given an organization "acme" that requires MFA with the owner "alice"
    And the organization "acme" has the member "bob"
    And "bob" signs in to "acme" again
    And the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "Bob's laptop" } } }
      """
    And "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    Then the schema "platform" holds "{bob.email}" in the tables "directory_invitation, directory_user, identity_session, identity_sign_in"
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the schema "platform" holds "{bob.email}" in no table
    And the schema "platform" holds "Bob's laptop" in no table
    And the user "{bob.id}" has no authenticator app, recovery code or sign-in
    And no session of the user "{bob.id}" has a user agent or an IP address
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[email]={bob.id}@deleted.invalid" to tenant "acme"
    Then the response value "/data/0/relationships/user/data/id" is "{bob.id}"

  Scenario: Sessions and sign-ins are deleted once they have been expired long enough
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carl"
    When the sessions and sign-ins of the user "{bob.id}" expired 31 days ago
    And the sessions and sign-ins of the user "{carl.id}" expired 29 days ago
    Then the user "{bob.id}" soon has no session and no sign-in
    And the user "{carl.id}" still has a session and a sign-in
