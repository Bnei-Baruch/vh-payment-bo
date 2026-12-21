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
  return { dispatch, specials: () => state.specials };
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

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(50, 0);
  expect(store.specials()).toEqual({
    list: [{ id: 1 }],
    totalCount: 120,
    paged: true,
    limit: 50,
    skip: 0,
  });
});

test("removing an entry refetches the page the admin is on", async () => {
  const store = newStore();
  ApiCustomers.removeSpecialEntry.mockResolvedValue({});
  await store.dispatch(fetchSpecials(100, 200));
  ApiCustomers.getSpecials.mockClear();

  await store.dispatch(removeSpecialEntry(7, () => {}));
  await Promise.resolve();

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(100, 200);
});

test("adding an entry goes back to the first page, where it is newest, and keeps the page size", async () => {
  const store = newStore();
  ApiCustomers.addSpecialEntry.mockResolvedValue({});
  await store.dispatch(fetchSpecials(100, 200));
  ApiCustomers.getSpecials.mockClear();

  await store.dispatch(addSpecialEntry({}, () => {}));
  await Promise.resolve();

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(100, 0);
});

test("search results are not paged, and an empty search shows the first page again", async () => {
  const store = newStore();
  ApiCustomers.searchSpecials.mockResolvedValue({
    data: [{ id: 3 }, { id: 4 }],
  });
  await store.dispatch(fetchSpecials(100, 200));

  await store.dispatch(searchSpecials("someone@example.com", "email"));

  expect(store.specials()).toMatchObject({
    list: [{ id: 3 }, { id: 4 }],
    totalCount: 2,
    paged: false,
  });

  ApiCustomers.getSpecials.mockClear();
  await store.dispatch(searchSpecials("", "email"));
  await Promise.resolve();

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(100, 0);
  expect(store.specials()).toMatchObject({ paged: true, skip: 0, limit: 100 });
});

test("removing an entry from search results shows the first page", async () => {
  const store = newStore();
  ApiCustomers.removeSpecialEntry.mockResolvedValue({});
  ApiCustomers.searchSpecials.mockResolvedValue({ data: [{ id: 3 }] });
  await store.dispatch(fetchSpecials(100, 200));
  await store.dispatch(searchSpecials("someone@example.com", "email"));
  ApiCustomers.getSpecials.mockClear();

  await store.dispatch(removeSpecialEntry(3, () => {}));
  await Promise.resolve();

  expect(ApiCustomers.getSpecials).toHaveBeenCalledWith(100, 0);
});
