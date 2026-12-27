import { ApiCustomers } from "../api/customersApi";
import customersReducer from "../reducers/customersReducer";
import {
  addSpecialEntry,
  fetchSpecials,
  removeSpecialEntry,
  searchSpecials,
} from "./customersActions";

jest.mock("../api/customersApi", () => ({
  ApiCustomers: {
    getSpecials: jest.fn(),
    addSpecialEntry: jest.fn(),
    removeSpecialEntry: jest.fn(),
    searchSpecials: jest.fn(),
  },
}));

const pageOf = (limit, skip) => ({
  data: [{ id: skip + 1 }],
  total: 120,
  skip,
  limit,
});

const newStore = () => {
  let state = customersReducer(undefined, { type: "init" });
  const getState = () => ({ customersReducer: state });
  const dispatch = (action) =>
    typeof action === "function"
      ? action(dispatch, getState)
      : (state = customersReducer(state, action));
  return { dispatch, specials: () => state.specials, loading: () => state.loading };
};

beforeEach(() => {
  jest.resetAllMocks();
  ApiCustomers.getSpecials.mockImplementation((limit, skip) =>
    Promise.resolve(pageOf(limit, skip))
  );
});

test("the list is fetched one page at a time and its total comes from the server", async () => {
  const store = newStore();

  await store.dispatch(fetchSpecials());

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(100, 0);
  expect(store.specials()).toEqual({
    list: [{ id: 1 }],
    totalCount: 120,
    paged: true,
    limit: 100,
    skip: 0,
  });
});

test("removing an entry refetches the page the admin is on", async () => {
  const store = newStore();
  ApiCustomers.removeSpecialEntry.mockResolvedValue({});
  await store.dispatch(fetchSpecials(25, 50));
  ApiCustomers.getSpecials.mockClear();

  await store.dispatch(removeSpecialEntry(7, () => {}));
  await Promise.resolve();

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(25, 50);
});

test("adding an entry goes back to the first page, where it is newest, and keeps the page size", async () => {
  const store = newStore();
  ApiCustomers.addSpecialEntry.mockResolvedValue({});
  await store.dispatch(fetchSpecials(25, 50));
  ApiCustomers.getSpecials.mockClear();

  await store.dispatch(addSpecialEntry({}, () => {}));
  await Promise.resolve();

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(25, 0);
});

test("search results are not paged, and an empty search shows the first page again", async () => {
  const store = newStore();
  ApiCustomers.searchSpecials.mockResolvedValue({
    data: [{ id: 3 }, { id: 4 }],
  });
  await store.dispatch(fetchSpecials(25, 50));

  await store.dispatch(searchSpecials("someone@example.com", "email"));

  expect(store.specials()).toMatchObject({
    list: [{ id: 3 }, { id: 4 }],
    totalCount: 2,
    paged: false,
  });

  ApiCustomers.getSpecials.mockClear();
  await store.dispatch(searchSpecials("", "email"));
  await Promise.resolve();

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(25, 0);
  expect(store.specials()).toMatchObject({ paged: true, skip: 0, limit: 25 });
});

test("removing an entry from search results shows the first page", async () => {
  const store = newStore();
  ApiCustomers.removeSpecialEntry.mockResolvedValue({});
  ApiCustomers.searchSpecials.mockResolvedValue({ data: [{ id: 3 }] });
  await store.dispatch(fetchSpecials(25, 50));
  await store.dispatch(searchSpecials("someone@example.com", "email"));
  ApiCustomers.getSpecials.mockClear();

  await store.dispatch(removeSpecialEntry(3, () => {}));
  await Promise.resolve();

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(25, 0);
});

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

test("a page that answers late does not replace the page clicked after it", async () => {
  const store = newStore();
  const page2 = deferred();
  ApiCustomers.getSpecials.mockImplementation((limit, skip) =>
    skip === 25 ? page2.promise : Promise.resolve(pageOf(limit, skip))
  );

  const late = store.dispatch(fetchSpecials(25, 25));
  await store.dispatch(fetchSpecials(25, 50));
  page2.resolve(pageOf(25, 25));
  await late;

  expect(store.specials()).toMatchObject({ list: [{ id: 51 }], skip: 50 });
});

test("the first page answering late does not replace a search made meanwhile", async () => {
  const store = newStore();
  const firstPage = deferred();
  ApiCustomers.getSpecials.mockReturnValue(firstPage.promise);
  ApiCustomers.searchSpecials.mockResolvedValue({ data: [{ id: 3 }] });

  store.dispatch(searchSpecials("", "email")); // on page load
  await store.dispatch(searchSpecials("someone@example.com", "email"));
  firstPage.resolve(pageOf(100, 0));
  await firstPage.promise;
  await Promise.resolve();

  expect(store.specials()).toMatchObject({ list: [{ id: 3 }], paged: false });
});

test("a page that fails to load leaves the page on screen and its page size", async () => {
  const store = newStore();
  await store.dispatch(fetchSpecials(25, 50));
  ApiCustomers.getSpecials.mockRejectedValue(new Error("500"));

  await store.dispatch(fetchSpecials(25, 75));

  expect(store.specials()).toEqual({
    list: [{ id: 51 }],
    totalCount: 120,
    paged: true,
    limit: 25,
    skip: 50,
  });
});

test("a list that fails to load after a search does not leave the search results", async () => {
  const store = newStore();
  await store.dispatch(fetchSpecials(25, 50));
  ApiCustomers.searchSpecials.mockResolvedValue({ data: [{ id: 3 }] });
  await store.dispatch(searchSpecials("someone@example.com", "email"));
  ApiCustomers.getSpecials.mockRejectedValue(new Error("500"));

  await store.dispatch(searchSpecials("", "email"));
  await new Promise((resolve) => setTimeout(resolve, 0));

  expect(store.specials()).toMatchObject({ list: [], totalCount: 0, limit: 25 });
});

test("a search that fails shows no results, not the page behind it", async () => {
  const store = newStore();
  await store.dispatch(fetchSpecials(25, 50));
  ApiCustomers.searchSpecials.mockRejectedValue(new Error("500"));

  await store.dispatch(searchSpecials("someone@example.com", "email"));

  expect(store.specials()).toEqual({
    list: [],
    totalCount: 0,
    paged: false,
    limit: 25,
    skip: 0,
  });
});

test("a page load replaced by a search does not leave the table loading", async () => {
  const store = newStore();
  const firstPage = deferred();
  ApiCustomers.getSpecials.mockReturnValue(firstPage.promise);
  ApiCustomers.searchSpecials.mockResolvedValue({ data: [{ id: 3 }] });

  const load = store.dispatch(searchSpecials("", "email"));
  await store.dispatch(searchSpecials("someone@example.com", "email"));
  firstPage.resolve(pageOf(100, 0));
  await load;
  await Promise.resolve();

  expect(store.loading()).toBe(false);
});
