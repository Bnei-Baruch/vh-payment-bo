import { freshToken } from "./freshToken";

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("a renewal that is never answered is given up after 10 seconds", async () => {
  const done = jest.fn();
  const result = freshToken({
    token: "old",
    updateToken: () => new Promise(() => {}),
  }).then((token) => {
    done();
    return token;
  });

  jest.advanceTimersByTime(9999);
  for (let i = 0; i < 10; i++) await Promise.resolve();
  expect(done).not.toHaveBeenCalled();

  jest.advanceTimersByTime(1);
  expect(await result).toBe("old");
  expect(console.error).toHaveBeenCalledTimes(1);
});

test("a renewal that is answered leaves no timer or error behind", async () => {
  const keycloak = {
    token: "old",
    updateToken: async () => {
      keycloak.token = "new";
      return true;
    },
  };

  expect(await freshToken(keycloak)).toBe("new");
  jest.advanceTimersByTime(10000);
  expect(console.error).not.toHaveBeenCalled();
});
