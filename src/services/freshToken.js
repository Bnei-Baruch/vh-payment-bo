// Renew when the token has less than this left, so it does not expire on the
// way to the server.
const MIN_VALIDITY_SECONDS = 30;

// Returns the login token, renewed first if it has expired or is about to.
// Calls made meanwhile wait for the same renewal (keycloak-js queues them).
//
// A failed renewal does not reject: the request goes out with what is left and
// fails with the server's 401, which callers already handle. If the login
// session itself is over, keycloak-js sends the user to the login page.
export const freshToken = async (keycloak) => {
  try {
    await keycloak.updateToken(MIN_VALIDITY_SECONDS);
  } catch (e) {
    console.error("Renewing the login token failed", e);
  }

  return keycloak.token;
};
