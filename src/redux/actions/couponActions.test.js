import { ApiCoupons } from "../api/couponApi";
import couponReducer from "../reducers/couponReducer";
import { clearCouponRedemptions, fetchCouponRedemptions, restoreCouponRedemption } from "./couponActions";

jest.mock("../api/couponApi", () => ({
  ApiCoupons: { getCouponRedemptions: jest.fn(), getCoupons: jest.fn(), restoreRedemption: jest.fn() },
}));

test("a reply for a coupon that is no longer open leaves the open coupon's list alone", async () => {
  let state = couponReducer(undefined, { type: "init" });
  const dispatch = (a) => { state = couponReducer(state, a); };
  const getState = () => ({ couponReducer: state });
  let replyA;
  ApiCoupons.getCouponRedemptions.mockImplementation((id) =>
    id === "A" ? new Promise((r) => { replyA = r; }) : Promise.resolve({ data: [{ id: "b1" }] }));

  dispatch(clearCouponRedemptions("A"));
  const late = fetchCouponRedemptions("A")(dispatch, getState); // e.g. the refetch after a revoke in A
  dispatch(clearCouponRedemptions("B")); // dialog switches to B
  await fetchCouponRedemptions("B")(dispatch, getState);
  replyA({ data: [{ id: "a1" }] });
  await late;

  expect(state.redemptions).toEqual({ couponId: "B", list: [{ id: "b1" }] });
});

test("of two refetches of the same coupon, an older reply arriving last is ignored", async () => {
  let state = couponReducer(undefined, { type: "init" });
  const dispatch = (a) => { state = couponReducer(state, a); };
  const getState = () => ({ couponReducer: state });
  let replyOld;
  ApiCoupons.getCouponRedemptions
    .mockImplementationOnce(() => new Promise((r) => { replyOld = r; })) // read before B was restored
    .mockImplementationOnce(() => Promise.resolve({ data: [{ id: "b", revoked_at: null }] }));

  dispatch(clearCouponRedemptions("C"));
  const old = fetchCouponRedemptions("C")(dispatch, getState);
  await fetchCouponRedemptions("C")(dispatch, getState);
  replyOld({ data: [{ id: "b", revoked_at: "2026-12-01" }] });
  await old;

  expect(state.redemptions.list).toEqual([{ id: "b", revoked_at: null }]);
});

test("an older refetch settles only once the newest one has written", async () => {
  let state = couponReducer(undefined, { type: "init" });
  const dispatch = (a) => { state = couponReducer(state, a); };
  const getState = () => ({ couponReducer: state });
  let replyNew;
  ApiCoupons.getCouponRedemptions
    .mockImplementationOnce(() => Promise.resolve({ data: [{ id: "b", revoked_at: "2026-12-01" }] }))
    .mockImplementationOnce(() => new Promise((r) => { replyNew = r; }));

  dispatch(clearCouponRedemptions("C"));
  let oldDone = false;
  const old = fetchCouponRedemptions("C")(dispatch, getState).then(() => { oldDone = true; });
  const latest = fetchCouponRedemptions("C")(dispatch, getState);
  await new Promise((r) => setTimeout(r, 0));
  expect(oldDone).toBe(false); // a Restore awaiting it stays disabled

  replyNew({ data: [{ id: "b", revoked_at: null }] });
  await Promise.all([old, latest]);
  expect(state.redemptions.list).toEqual([{ id: "b", revoked_at: null }]);
});

test("a refetch for a closed coupon does not cancel the open coupon's fetch", async () => {
  let state = couponReducer(undefined, { type: "init" });
  const dispatch = (a) => { state = couponReducer(state, a); };
  const getState = () => ({ couponReducer: state });
  let replyB;
  ApiCoupons.getCouponRedemptions.mockImplementation((id) =>
    id === "B" ? new Promise((r) => { replyB = r; }) : Promise.resolve({ data: [{ id: "a1" }] }));

  dispatch(clearCouponRedemptions("B")); // A's dialog was closed, B is open
  const b = fetchCouponRedemptions("B")(dispatch, getState);
  await fetchCouponRedemptions("A")(dispatch, getState); // the refetch after A's restore returns now
  replyB({ data: [{ id: "b1" }] });
  await b;

  expect(state.redemptions).toEqual({ couponId: "B", list: [{ id: "b1" }] });
});

test("restore posts the redemption and refetches the open coupon's list", async () => {
  let state = couponReducer(undefined, { type: "init" });
  const dispatch = (a) => (typeof a === "function" ? a(dispatch, getState) : (state = couponReducer(state, a)));
  const getState = () => ({ couponReducer: state });
  ApiCoupons.restoreRedemption.mockResolvedValue({});
  ApiCoupons.getCoupons.mockResolvedValue({ data: [] });
  ApiCoupons.getCouponRedemptions.mockResolvedValue({ data: [{ id: "r1", revoked_at: null }] });
  // the row must already be restored when onSuccess re-enables its button
  const onSuccess = jest.fn(() => expect(state.redemptions.list).toEqual([{ id: "r1", revoked_at: null }]));

  dispatch(clearCouponRedemptions("C"));
  const onError = jest.fn(); // also receives a failed expect inside onSuccess
  await restoreCouponRedemption("C", "r1", onSuccess, onError)(dispatch);

  expect(ApiCoupons.restoreRedemption).toHaveBeenCalledWith("C", "r1");
  expect(state.redemptions).toEqual({ couponId: "C", list: [{ id: "r1", revoked_at: null }] });
  expect(onSuccess).toHaveBeenCalled();
  expect(onError).not.toHaveBeenCalled();
});
