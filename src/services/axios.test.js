import axiosInstance from "./axios";
import store from "../redux/store";
import { setLoggedInUser } from "../redux/actions/userActions";

const sentToken = async () => {
  let sent;
  await axiosInstance({
    url: "/anything",
    adapter: async (config) => {
      sent = config.headers.Authorization;
      return { data: {}, status: 200, headers: {}, config };
    },
  });
  return sent;
};

const logIn = (keycloak) => store.dispatch(setLoggedInUser({ keycloak }));

test("a request waits for the token to be renewed and sends the new one", async () => {
  const keycloak = {
    token: "old",
    updateToken: jest.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      keycloak.token = "new";
      return true;
    }),
  };
  logIn(keycloak);

  expect(await sentToken()).toBe("Bearer new");
  expect(keycloak.updateToken).toHaveBeenCalledWith(30);
});

test("a token that needs no renewal is sent as it is", async () => {
  logIn({ token: "valid", updateToken: async () => false });

  expect(await sentToken()).toBe("Bearer valid");
});

test("when the renewal fails, the request still goes out", async () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  logIn({ token: "old", updateToken: () => Promise.reject(new Error("down")) });

  expect(await sentToken()).toBe("Bearer old");
});
