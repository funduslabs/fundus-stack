Feature: Changes of single sign-on at the same time do not block each other
  Enforcing single sign-on and disabling an identity provider take the lock of
  single sign-on and the row of the organization. Both take the row first;
  the other way round PostgreSQL would have to end one of them.

  Scenario: Single sign-on is enforced while a provider that is not the last one is disabled
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" made "bob" a break-glass user in "acme"
    And "alice" added the identity provider "Stays" to "acme"
    And "alice" added the identity provider "Leaves" to "acme"
    When "alice" disables the identity provider "Leaves" of "acme" and, while that waits, enforces single sign-on
    Then both changes are carried out
