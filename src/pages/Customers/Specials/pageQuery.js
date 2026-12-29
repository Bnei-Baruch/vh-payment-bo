import { rowsPerPageOptions } from "../../../constants/table";
import { SPECIALS_PAGE_SIZE } from "../../../constants/specials";

// The list's page lives in the URL as ?page=<1-based>&rows=<page size>, so a
// reload or a shared link opens the same page. Anything not understood falls
// back to the first page at the default size.
export const pageFromQuery = (search) => {
  const params = new URLSearchParams(search);
  const rows = Number(params.get("rows"));
  const limit = rowsPerPageOptions.includes(rows) ? rows : SPECIALS_PAGE_SIZE;
  const page = Number(params.get("page"));
  const pageIndex = Number.isInteger(page) && page >= 1 ? page - 1 : 0;

  return { limit, skip: pageIndex * limit };
};

export const queryForPage = (search, { limit, skip }) => {
  const params = new URLSearchParams(search);
  params.set("page", String(Math.floor(skip / limit) + 1));
  params.set("rows", String(limit));

  return `?${params.toString()}`;
};
