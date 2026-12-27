import React from "react";
import ReactDOM from "react-dom";
import thunk from "redux-thunk";
import { Provider } from "react-redux";
import { act } from "react-dom/test-utils";
import { MemoryRouter, useHistory } from "react-router-dom";
import { applyMiddleware, combineReducers, createStore } from "redux";

import { useData } from "./useData";
import { ApiCustomers } from "../../../redux/api/customersApi";
import customersReducer from "../../../redux/reducers/customersReducer";

jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (k) => k }) }));
jest.mock("../../../hooks", () => ({ useModal: () => ({}) }));
jest.mock("../../../redux/api/customersApi", () => ({
  ApiCustomers: { getSpecials: jest.fn(), searchSpecials: jest.fn() },
}));

let container;
let data;
let history;

const Probe = () => {
  data = useData();
  history = useHistory();
  return null;
};

const openAt = (url) =>
  act(async () => {
    const store = createStore(
      combineReducers({ customersReducer }),
      applyMiddleware(thunk)
    );
    ReactDOM.render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[url]}>
          <Probe />
        </MemoryRouter>
      </Provider>,
      container
    );
  });

// What the sidebar link does.
const clickSidebar = () => act(async () => history.push("/specials"));

const search = async (query) => {
  await act(async () => data.setSearchQuery(query));
  await act(async () => data.onPressSearch());
};

beforeEach(() => {
  container = document.createElement("div");
  ApiCustomers.getSpecials.mockReset();
  ApiCustomers.getSpecials.mockImplementation((limit, skip) =>
    Promise.resolve({ data: [{ id: skip + 1 }], total: 1000 })
  );
  ApiCustomers.searchSpecials.mockResolvedValue({ data: [{ id: 7 }] });
});

afterEach(() => ReactDOM.unmountComponentAtNode(container));

test("the page in the URL is fetched once", async () => {
  await openAt("/specials?page=2&rows=100");

  expect(ApiCustomers.getSpecials.mock.calls).toEqual([[100, 100]]);
  expect(data.pager.page).toBe(1);
});

test("changing the page updates the URL without fetching it again", async () => {
  await openAt("/specials");

  await act(async () => data.pager.onChangePage(null, 2));

  expect(history.location.search).toBe("?page=3&rows=100");
  expect(ApiCustomers.getSpecials.mock.calls).toEqual([
    [100, 0],
    [100, 200],
  ]);
});

test("the sidebar link goes back to the first page", async () => {
  await openAt("/specials?page=2&rows=100");

  await clickSidebar();

  expect(ApiCustomers.getSpecials).toHaveBeenLastCalledWith(100, 0);
  expect(data.pager.page).toBe(0);
});

test("the sidebar link leaves a search, even when the URL does not change", async () => {
  await openAt("/specials?page=1&rows=100");
  await clickSidebar();
  await search("someone@example.com");
  expect(data.pager).toBeNull();

  await clickSidebar();

  expect(data.searchQuery).toBe("");
  expect(data.pager.page).toBe(0);
  expect(data.tableData).toEqual([{ id: 1 }]);
});

test("a page past the end shows the last page", async () => {
  ApiCustomers.getSpecials.mockImplementation((limit, skip) =>
    Promise.resolve({ data: skip < 250 ? [{ id: skip + 1 }] : [], total: 250 })
  );

  await openAt("/specials?page=99&rows=100");

  expect(data.pager.page).toBe(2);
  expect(history.location.search).toBe("?page=3&rows=100");
  expect(ApiCustomers.getSpecials).toHaveBeenCalledTimes(2);
});
