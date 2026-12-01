import { redemptionRows, toCsv, toTsv } from "./redemptionsExport";

const t = (k) => k.replace("Coupons.", "");
const r = { first_name: "Dana", last_name: "Levi", email: "a@example.com", redeemed_at: "2026-11-27",
  benefit_start: "2026-11-01", benefit_end: "2027-01-31", revoked_at: "" };

test("rows hold name, email and dates, one row per redemption", () => {
  expect(redemptionRows([r], t)).toEqual([
    ["firstName", "lastName", "email", "redeemedAt", "window", "revoked"],
    ["Dana", "Levi", "a@example.com", "2026-11-27", "2026-11-01 – 2027-01-31", ""],
  ]);
});

test("a name starting with = is neutralised for spreadsheets", () => {
  expect(redemptionRows([{ ...r, first_name: "=HYPERLINK(1)" }], t)[1][0]).toBe("'=HYPERLINK(1)");
});

test("missing names and a revoked row give empty cells and the revoke date", () => {
  const [, row] = redemptionRows([{ ...r, first_name: undefined, last_name: null, revoked_at: "2026-11-30" }], t);
  expect([row[0], row[1], row[5]]).toEqual(["", "", "2026-11-30"]);
});

test("a missing date is empty, not 'Invalid date'", () => {
  const [, row] = redemptionRows([{ ...r, benefit_start: null, benefit_end: null }], t);
  expect(row[4]).toBe("–");
});

test("tabs and newlines are flattened, also before a formula character", () => {
  expect(redemptionRows([{ ...r, first_name: "\t=cmd", last_name: "a\nb" }], t)[1].slice(0, 2)).toEqual(["'=cmd", "a b"]);
});

test("tsv puts a tab between cells and a newline between rows", () => {
  expect(toTsv([["a", "b"], ["c", "d"]])).toBe("a\tb\nc\td");
});

test("tsv quotes a cell holding a double quote so a paste cannot shift columns", () => {
  expect(toTsv([['"Smith', "b"]])).toBe('"""Smith"\tb');
});

test("csv quotes every cell and doubles quotes", () => {
  expect(toCsv([["a", 'b"c']])).toBe('"a","b""c"');
});
