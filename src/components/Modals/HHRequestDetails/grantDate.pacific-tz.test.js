// grantDate must show the stored UTC calendar day even west of UTC, where a
// local-time format would show the day before (see grantMonths.london-tz.test.js
// for why timezone-mock).
import timezoneMock from "timezone-mock";

import { grantDate } from "./useData";

describe("grantDate (mocked US/Pacific)", () => {
  beforeAll(() => timezoneMock.register("US/Pacific"));
  afterAll(() => timezoneMock.unregister());

  it("shows a UTC-midnight start and end on their own day", () => {
    const grant = { start_date: "2026-07-01T00:00:00.000Z", end_date: "2027-01-01T00:00:00.000Z" };
    expect([grantDate(grant, "start_date"), grantDate(grant, "end_date")]).toEqual(["01-07-2026", "01-01-2027"]);
  });

  it("is empty without a grant", () => expect(grantDate(null, "end_date")).toBe(""));
});
