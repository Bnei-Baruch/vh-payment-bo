// Renew when the token has less than this left, so it does not expire on the
// way to the server.
const MIN_VALIDITY_SECONDS = 30;

// keycloak-js sets no time limit on a renewal, and later calls join the one
// already running, so without this a renewal that is never answered would hold
// every call until the page is reloaded.
const RENEWAL_TIMEOUT_MS = 10000;

const withTimeout = (promise, ms) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`No answer in ${ms} ms`)), ms);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

// Returns the login token, renewed first if it has expired or is about to.
// Calls made meanwhile wait for the same renewal (keycloak-js queues them).
//
// A failed or unanswered renewal does not reject: the request goes out with
// what is left and fails with the server's 401, which callers already handle.
// If the login session itself is over, keycloak-js sends the user to the login
// page.
export const freshToken = async (keycloak) => {
  try {
    await withTimeout(
      keycloak.updateToken(MIN_VALIDITY_SECONDS),
      RENEWAL_TIMEOUT_MS
    );
  } catch (e) {
    console.error("Renewing the login token failed", e);
  }

  return keycloak.token;
};
