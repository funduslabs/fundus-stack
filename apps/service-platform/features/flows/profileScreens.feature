Feature: Language and theme follow the account
  The profile page of the host `app-platform` saves a new language and
  theme on the account (`PATCH /auth/me`) as well as in the browser. At
  sign-in the console takes them from the account, so they apply in every
  browser; what one browser kept is only the fallback. These scenarios use
  the built host in a browser (jsdom) against the service; every page opens
  in a browser of its own.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: A language and theme chosen in one browser apply in another
    When "alice" opens "/account/profile" of tenant "acme" in the browser
    Then the page shows the heading "Profile"
    When I press "Deutsch" on the page
    Then the page shows the heading "Profil"
    When I press "Dunkel" on the page
    Then the page is in the language "de" with the theme "dark"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme" until the response value "/data/attributes/theme" is "dark"
    Then the response value "/data/attributes/locale" is "de"
    When "alice" opens "/" of tenant "acme" in the browser
    Then the page shows the heading "Willkommen, alice"
    And the page is in the language "de" with the theme "dark"
    And the page has no script errors
