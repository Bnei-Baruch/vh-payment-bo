/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";

import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";

import { useModal } from "../../../hooks";
import {
  createCouponEntry,
  updateCouponEntry,
  fetchCouponRedemptions,
  clearCouponRedemptions,
  revokeCouponRedemption,
  restoreCouponRedemption,
} from "../../../redux/actions/couponActions";

// Coupon dates cross the API as inclusive "YYYY-MM-DD" UTC days — the
// backend owns all timezone conversion, so here they are plain strings both ways.
const parseProps = (properties) => {
  if (!properties) return {};
  if (typeof properties !== "string") return properties;
  try {
    return JSON.parse(properties);
  } catch (e) {
    console.error("parseProps", e);
    return {};
  }
};

const defaultValues = () => ({
  prefix: "",
  description: "",
  enabled: true,
  type: "percent",
  discount_pct: "",
  fixed_price: "",
  currency: "USD",
  benefit_type: "months",
  benefit_months: "",
  benefit_start: "",
  benefit_end: "",
  charge_on: "",
  countries: [],
  max_redemptions: 25,
  redeem_from: "",
  redeem_until: "",
});

export const useData = (modal, coupon) => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [isOpenAlert, setIsOpenAlert] = useState(false);
  const [createdCode, setCreatedCode] = useState(null);
  const [successMsg, setSuccessMsg] = useState(""); // translation key of the last revoke/restore
  const [errorMsg, setErrorMsg] = useState("");
  const confirmationModal = useModal();
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [restoringIds, setRestoringIds] = useState([]); // each Restore stays disabled until its request is done: a second click would 404

  const redemptions = useSelector((state) => state.couponReducer.redemptions.list);

  const isEditMode = !!coupon;
  const locked = isEditMode && (coupon.redemptions_count ?? 0) > 0;

  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: defaultValues(),
    mode: "onChange",
  });

  useEffect(() => {
    if (!modal.isVisible) return;
    if (coupon) {
      const p = parseProps(coupon.properties);
      reset({
        prefix: "",
        description: coupon.description || "",
        enabled: coupon.enabled,
        type: coupon.type || "percent",
        discount_pct: p.discount_pct != null ? p.discount_pct : "",
        fixed_price: p.fixed_price != null ? p.fixed_price : "",
        currency: p.currency || "USD",
        benefit_type: coupon.benefit_months != null ? "months" : "window",
        benefit_months: coupon.benefit_months != null ? coupon.benefit_months : "",
        benefit_start: coupon.benefit_start || "",
        benefit_end: coupon.benefit_end || "",
        charge_on: coupon.charge_on || "",
        countries: coupon.countries || [],
        max_redemptions: coupon.max_redemptions,
        redeem_until: coupon.redeem_until || "",
      });
      dispatch(clearCouponRedemptions(coupon.id)); // drop the previous coupon's rows before refetch
      dispatch(fetchCouponRedemptions(coupon.id));
    } else {
      reset(defaultValues());
    }
  }, [coupon, modal.isVisible]);

  const discountType = watch("type");
  const benefitType = watch("benefit_type");
  const chargeOn = watch("charge_on");

  const buildDiscountAndBenefit = (data) => {
    const properties =
      data.type === "percent"
        ? { discount_pct: parseFloat(data.discount_pct) }
        : { fixed_price: parseFloat(data.fixed_price), currency: data.currency };
    const benefit =
      data.benefit_type === "months"
        ? { benefit_months: parseInt(data.benefit_months, 10), charge_on: data.charge_on }
        : { benefit_start: data.benefit_start, benefit_end: data.benefit_end, charge_on: "" };
    return { type: data.type, properties, ...benefit };
  };

  const onSubmit = (data) => {
    setLoading(true);
    // Only send redeem_until when it actually changed, so an unrelated edit never
    // rewrites it (the backend keeps its stored value when the field is absent).
    const redeemUntilChanged = !isEditMode || data.redeem_until !== (coupon.redeem_until || "");
    const editable = {
      description: data.description || "",
      countries: data.countries,
      max_redemptions: parseInt(data.max_redemptions, 10),
      ...(data.redeem_until && redeemUntilChanged ? { redeem_until: data.redeem_until } : {}),
    };

    if (isEditMode) {
      const payload = { ...editable, enabled: data.enabled };
      // Discount/benefit are locked once the coupon has redemptions (§4).
      if (!locked) Object.assign(payload, buildDiscountAndBenefit(data));
      // Like redeem_until: the server re-checks any charge_on it gets, so an unchanged past one would block the edit.
      if (payload.charge_on === (coupon.charge_on || "")) delete payload.charge_on;
      dispatch(updateCouponEntry(coupon.id, payload, onSuccess, onError));
    } else {
      dispatch(
        createCouponEntry(
          { prefix: data.prefix, ...editable, ...buildDiscountAndBenefit(data),
            ...(data.redeem_from ? { redeem_from: data.redeem_from } : {}) },
          onSuccess,
          onError
        )
      );
    }
  };

  const onSuccess = (created) => {
    setLoading(false);
    setCreatedCode(created?.code || null);
    setIsOpenAlert(true);
    modal.hideModal();
    reset(defaultValues());
  };

  const onError = (e) => {
    setLoading(false);
    setErrorMsg(e?.response?.data?.error || "Request failed");
  };

  const onPressRevoke = (redemption) => {
    setRevokeTarget(redemption);
    confirmationModal.showModal();
  };

  const onConfirmRevoke = () => {
    if (!revokeTarget) return;
    confirmationModal.hideModal();
    dispatch(
      revokeCouponRedemption(
        coupon.id,
        revokeTarget.id,
        () => {
          setRevokeTarget(null);
          setSuccessMsg("Coupons.revokeSuccess");
        },
        onError
      )
    );
  };

  const onPressRestore = ({ id }) => {
    setRestoringIds((ids) => [...ids, id]);
    dispatch(restoreCouponRedemption(coupon.id, id, () => setSuccessMsg("Coupons.restoreSuccess"), onError))
      .finally(() => setRestoringIds((ids) => ids.filter((x) => x !== id)));
  };

  return {
    loading,
    control,
    isEditMode,
    locked,
    discountType,
    benefitType,
    chargeOn,
    coupon,
    redemptions,
    isOpenAlert,
    setIsOpenAlert,
    createdCode,
    setCreatedCode,
    successMsg,
    setSuccessMsg,
    errorMsg,
    setErrorMsg,
    confirmationModal,
    onPressRevoke,
    onConfirmRevoke,
    onPressRestore,
    restoringIds,
    onPressSubmit: handleSubmit(onSubmit),
  };
};
