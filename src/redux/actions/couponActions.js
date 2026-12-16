import { ApiCoupons } from "../api/couponApi";
import {
  SET_COUPONS_LOADING,
  FETCH_COUPONS_SUCCESS,
  FETCH_COUPONS_FAILED,
  FETCH_COUPON_REDEMPTIONS_SUCCESS,
  FETCH_COUPON_REDEMPTIONS_FAILED,
} from "../constants";

// Each fetch's number: only the newest request writes, since an older reply can predate a later revoke/restore.
let couponsReq = 0, redemptionsReq = 0;

export const fetchCoupons = () => {
  return async (dispatch) => {
    const req = ++couponsReq;
    dispatch({ type: SET_COUPONS_LOADING, payload: true });
    try {
      const result = await ApiCoupons.getCoupons();
      if (req !== couponsReq) return;
      dispatch({ type: FETCH_COUPONS_SUCCESS, payload: { list: result?.data ?? [] } });
    } catch (e) {
      if (req !== couponsReq) return;
      console.error("FETCH_COUPONS_FAILED", e);
      dispatch({ type: FETCH_COUPONS_FAILED });
    } finally {
      dispatch({ type: SET_COUPONS_LOADING, payload: false });
    }
  };
};

// Clears the redemptions slice immediately (before a refetch) so a stale
// coupon's rows don't flash when opening a different coupon.
export const clearCouponRedemptions = (couponId) => ({
  type: FETCH_COUPON_REDEMPTIONS_SUCCESS,
  payload: { couponId, list: [] }, // the coupon whose dialog is open
});

export const fetchCouponRedemptions = (couponId) => {
  return async (dispatch, getState) => {
    const req = ++redemptionsReq;
    // a reply for a closed coupon or an older request must not touch the open list
    const isOpen = () => req === redemptionsReq && getState().couponReducer.redemptions.couponId === couponId;
    try {
      const result = await ApiCoupons.getCouponRedemptions(couponId);
      if (!isOpen()) return;
      dispatch({ type: FETCH_COUPON_REDEMPTIONS_SUCCESS, payload: { couponId, list: result?.data ?? [] } });
    } catch (e) {
      if (!isOpen()) return;
      console.error("FETCH_COUPON_REDEMPTIONS_FAILED", e);
      dispatch({ type: FETCH_COUPON_REDEMPTIONS_FAILED });
    }
  };
};

export const createCouponEntry = (payload, onSuccess, onError) => {
  return async (dispatch) => {
    try {
      const response = await ApiCoupons.createCoupon(payload);
      dispatch(fetchCoupons());
      onSuccess(response.data?.data);
    } catch (e) {
      console.error("Create coupon failed", e);
      if (onError) onError(e);
    }
  };
};

export const updateCouponEntry = (couponId, payload, onSuccess, onError) => {
  return async (dispatch) => {
    try {
      await ApiCoupons.updateCoupon(couponId, payload);
      dispatch(fetchCoupons());
      onSuccess();
    } catch (e) {
      console.error("Update coupon failed", e);
      if (onError) onError(e);
    }
  };
};

// Revoke and restore differ only in the call; both refetch the list and the counts.
const redemptionAction = (call, label) => (couponId, redemptionId, onSuccess, onError) => {
  return async (dispatch) => {
    try {
      await call(couponId, redemptionId);
      await dispatch(fetchCouponRedemptions(couponId)); // the row must change before its button is enabled again
      dispatch(fetchCoupons());
      onSuccess();
    } catch (e) {
      console.error(`${label} redemption failed`, e);
      if (onError) onError(e);
    }
  };
};

export const revokeCouponRedemption = redemptionAction(ApiCoupons.revokeRedemption, "Revoke");
export const restoreCouponRedemption = redemptionAction(ApiCoupons.restoreRedemption, "Restore");
