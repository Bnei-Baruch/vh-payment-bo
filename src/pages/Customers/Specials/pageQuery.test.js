import { pageFromQuery, queryForPage } from "./pageQuery";

test("the URL's 1-based page and page size become a skip and a limit", () => {
  expect(pageFromQuery("?page=3&rows=25")).toEqual({ limit: 25, skip: 50 });
});

test("no page in the URL is the first page at the default size", () => {
  expect(pageFromQuery("")).toEqual({ limit: 100, skip: 0 });
});

test("a page size the dropdown does not offer falls back to the default", () => {
  expect(pageFromQuery("?page=2&rows=5000")).toEqual({ limit: 100, skip: 100 });
});

test("a page that is not a positive whole number is the first page", () => {
  ["?page=0", "?page=-2", "?page=1.5", "?page=abc"].forEach((search) =>
    expect(pageFromQuery(`${search}&rows=10`)).toEqual({ limit: 10, skip: 0 })
  );
});

test("the page is written back 1-based, keeping other parameters", () => {
  expect(queryForPage("?tab=x&page=9", { limit: 25, skip: 50 })).toBe(
    "?tab=x&page=3&rows=25"
  );
});

test("a page read from the URL and written back is unchanged", () => {
  const search = "?page=7&rows=50";
  expect(queryForPage("", pageFromQuery(search))).toBe(search);
});
