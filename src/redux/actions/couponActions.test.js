import { ApiCoupons } from "../api/couponApi";
import couponReducer from "../reducers/couponReducer";
import { clearCouponRedemptions, fetchCouponRedemptions } from "./couponActions";

jest.mock("../api/couponApi", () => ({ ApiCoupons: { getCouponRedemptions: jest.fn() } }));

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
