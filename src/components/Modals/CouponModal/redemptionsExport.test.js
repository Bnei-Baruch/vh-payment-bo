import { redemptionRows, toTsv } from "./redemptionsExport";

const t = (k) => k.replace("Coupons.", "");
const r = { first_name: "Dana", last_name: "Levi", email: "a@example.com", redeemed_at: "2026-11-27",
  benefit_start: "2026-11-01", benefit_end: "2027-01-31", revoked_at: "" };

test("rows hold name, email and dates, one row per redemption", () => {
  expect(redemptionRows([r], t)).toEqual([
    ["firstName", "lastName", "email", "redeemedAt", "window", "revoked"],
    ["Dana", "Levi", "a@example.com", "27-11-2026", "01-11-2026 – 31-01-2027", ""],
  ]);
});

test("a name starting with = is neutralised for spreadsheets", () => {
  expect(redemptionRows([{ ...r, first_name: "=HYPERLINK(1)" }], t)[1][0]).toBe("'=HYPERLINK(1)");
});

test("tsv puts a tab between cells and a newline between rows", () => {
  expect(toTsv([["a", "b"], ["c\td", "e"]])).toBe("a\tb\nc d\te");
});
