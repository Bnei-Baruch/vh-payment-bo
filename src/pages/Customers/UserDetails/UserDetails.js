import React from "react";

import PermIdentityOutlinedIcon from "@material-ui/icons/PermIdentityOutlined";
import MonetizationOnIcon from "@material-ui/icons/MonetizationOn";
import MonetizationOnOutlinedIcon from "@material-ui/icons/MonetizationOnOutlined";
import DeleteForeverIcon from "@material-ui/icons/DeleteForever";
import EmailOutlinedIcon from "@material-ui/icons/EmailOutlined";
import ArrowBackIosIcon from "@material-ui/icons/ArrowBackIos";
import MergeTypeIcon from "@material-ui/icons/MergeType";
import CancelIcon from "@material-ui/icons/Cancel";
import DeleteIcon from "@material-ui/icons/Delete";
import EditIcon from "@material-ui/icons/Edit";
import SendIcon from "@material-ui/icons/Send";
import AddIcon from "@material-ui/icons/Add";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";
import {
  Box,
  Tab,
  Tabs,
  Button,
  Typography,
  TableCell,
  TableRow,
  withStyles,
  TextField,
  FormControl,
  Select,
  MenuItem,
  Snackbar,
  Avatar,
} from "@material-ui/core";
import MUIDataTable from "mui-datatables";
import moment from "moment";

import {
  AddSpecialEntry,
  Confirmation,
  MergeAccounts,
  OfflinePayment,
  SpouseModal,
  PriceCalculatorModal,
} from "../../../components";
import { useData } from "./useData";
import "./styles.css";
import { fieldsForEditing } from "../../../constants/table";
import { Alert } from "@material-ui/lab";

export default function UserDetails() {
  const { t } = useTranslation();
  const {
    alert,
    goBack,
    orders,
    loading,
    control,
    options,
    payments,
    userName,
    userData,
    comments,
    activeTab,
    hasSpecial,
    cardDetails,
    onHideAlert,
    currentUser,
    noteControl,
    userDataArr,
    onPressSave,
    setActiveTab,
    onPressMerge,
    hasCreditCard,
    ordersColumns,
    onAddNoteClick,
    addSpecialModal,
    paymentsColumns,
    membershipInfo,
    paymentModalRef,
    refreshUserInfo,
    confirmationInfo,
    isEnabledSaveBtn,
    onUpdateCardPress,
    isUpdatingCard,
    onPressAddSpecial,
    isEditablePayment,
    onDeleteNoteClick,
    confirmationModal,
    mergeAccountsModal,
    onPressEditPayment,
    offlinePaymentModal,
    onPressDeleteSpecial,
    onPressOfflinePayment,
    onPressCancelMembership,
    scheduledOrder,
    onPressCancelRegistration,
    onPressCalculatePrice,
    priceCalculatorModal,
    // Spouse functionality
    spouseModal,
    selectedSpouse,
    setSelectedSpouse,
    onPressSetSpouse,
    onPressRemoveSpouse,
    onSetSpouse,
  } = useData();

  const renderStatus = () => {
    const status = userData?.membership_active ? "active" : "notActive";

    return (
      <div className={`value ${status}`}>
        {userData?.membership_active
          ? t("Search.active")
          : t("Search.notActive")}
      </div>
    );
  };

  const userDataColumns = [
    { name: "key", label: "" },
    {
      name: "value",
      label: "",
      options: {
        customBodyRender: (value, { rowData }) => {
          const canBeEdited = fieldsForEditing.find(
            ({ name }) => name === rowData[0]
          );

          if (canBeEdited?.type) {
            return (
              <Controller
                name={canBeEdited.name}
                control={control}
                render={({ field: { onChange, value } }) => (
                  <FormControl focused={true} style={{ width: "100%" }}>
                    {canBeEdited?.type === "date" && (
                      <TextField
                        type="date"
                        value={value}
                        onChange={onChange}
                      />
                    )}

                    {canBeEdited?.type === "dropdown" && (
                      <Select value={value} onChange={onChange}>
                        {canBeEdited?.data.map(({ label, ISO, code }) => {
                          const value = ISO ?? code;

                          return (
                            <MenuItem key={value} value={value}>
                              {label}
                            </MenuItem>
                          );
                        })}
                      </Select>
                    )}
                  </FormControl>
                )}
              />
            );
          }

          if (canBeEdited) {
            return (
              <Controller
                name={canBeEdited.name}
                control={control}
                render={({ field: { onChange, value } }) => (
                  <FormControl style={{ width: "100%" }}>
                    <TextField value={value} onChange={onChange} />
                  </FormControl>
                )}
              />
            );
          }

          return value;
        },
      },
    },
  ];

  const CustomTableCell = withStyles(() => ({
    head: {
      backgroundColor: "var(--color-grey)",
      color: "var(--color-white)",
      fontWeight: "700",
      border: "1px solid var(--color-white)",
    },
    body: {
      border: "1px solid var(--color-grey)",
    },
  }))(TableCell);

  const renderFlatView = () => {
    return (
      <>
        <Box
          mt={7}
          mb={5}
          display="flex"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          position="relative"
        >
          <Typography
            variant="h3"
            style={{
              color: "var(--color-primary)",
              backgroundColor: "#f2f2f2",
              zIndex: 2,
              paddingLeft: 20,
              paddingRight: 20,
            }}
          >
            {t("UserDetails.orders")}
          </Typography>
          <Box
            width="100%"
            height="1px"
            position="absolute"
            bgcolor="rgba(224, 224, 224, 1)"
          />
        </Box>

        <MUIDataTable
          columns={ordersColumns}
          options={{ ...options, sort: true }}
          className="scrollable-table"
          data={loading ? [] : orders}
        />

        <Box
          mt={7}
          mb={5}
          display="flex"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          position="relative"
        >
          <Typography
            variant="h3"
            style={{
              color: "var(--color-primary)",
              backgroundColor: "#f2f2f2",
              zIndex: 2,
              paddingLeft: 20,
              paddingRight: 20,
            }}
          >
            {t("UserDetails.payment")}
          </Typography>
          <Box
            width="100%"
            height="1px"
            position="absolute"
            bgcolor="rgba(224, 224, 224, 1)"
          />
        </Box>

        <MUIDataTable
          columns={paymentsColumns}
          options={options}
          className="scrollable-table"
          data={loading ? [] : payments}
        />

        <Box
          mt={7}
          mb={5}
          display="flex"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          position="relative"
        >
          <Typography
            variant="h3"
            style={{
              color: "var(--color-primary)",
              backgroundColor: "#f2f2f2",
              zIndex: 2,
              paddingLeft: 20,
              paddingRight: 20,
            }}
          >
            {t("UserDetails.user")}
          </Typography>
          <Box
            width="100%"
            height="1px"
            position="absolute"
            bgcolor="rgba(224, 224, 224, 1)"
          />
        </Box>

        <Box
          display="flex"
          justifyContent="space-between"
          flexDirection={{ xs: "column", sm: "row" }}
        >
          <MUIDataTable
            data={loading ? [] : userDataArr.slice(0, userDataArr.length / 2)}
            className="table"
            columns={userDataColumns}
            options={options}
          />
          <MUIDataTable
            data={loading ? [] : userDataArr.slice(userDataArr.length / 2)}
            className="table"
            columns={userDataColumns}
            options={options}
          />
        </Box>

        <Box display="flex" justifyContent="center" mt={5}>
          <Button
            disabled={!isEnabledSaveBtn}
            onClick={onPressSave}
            variant="contained"
            style={{
              opacity: isEnabledSaveBtn ? 1 : 0.6,
              background: "var(--color-primary)",
              color: "var(--color-white)",
              width: 130,
            }}
          >
            {t("UserDetails.save")}
          </Button>
        </Box>
      </>
    );
  };

  const renderTree = () => {
    const collapsibleOptions = {
      ...options,
      sort: true,
      expandableRows: true,
      expandableRowsHeader: false,
      renderExpandableRow: (rowData) => {
        const relatedPayments = payments.filter(
          ({ order_id }) => order_id === rowData[0]
        );

        return (
          <>
            <TableRow>
              <TableCell />
              <TableCell />
              {paymentsColumns.map(
                ({ label }, idx) =>
                  label !== "order_id" && (
                    <CustomTableCell key={idx} align="center" variant="head">
                      {label}
                    </CustomTableCell>
                  )
              )}
            </TableRow>
            {relatedPayments.map((values, i) => (
              <TableRow key={i}>
                <TableCell />
                <TableCell />
                {paymentsColumns.map(
                  ({ label }, idx) =>
                    label !== "order_id" && (
                      <CustomTableCell key={idx} align="center">
                        {values[label]}
                      </CustomTableCell>
                    )
                )}
              </TableRow>
            ))}
          </>
        );
      },
    };

    return (
      <>
        <Box
          mt={7}
          mb={5}
          display="flex"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          position="relative"
        >
          <Typography
            variant="h3"
            style={{
              color: "var(--color-primary)",
              backgroundColor: "#f2f2f2",
              zIndex: 2,
              paddingLeft: 20,
              paddingRight: 20,
            }}
          >
            {t("UserDetails.orders")}
          </Typography>
          <Box
            width="100%"
            height="1px"
            position="absolute"
            bgcolor="rgba(224, 224, 224, 1)"
          />
        </Box>

        <MUIDataTable
          columns={ordersColumns}
          className="scrollable-table"
          data={loading ? [] : orders}
          options={collapsibleOptions}
        />
      </>
    );
  };

  return (
    <div className="user-details-container">
      <Box
        display="flex"
        alignItems="center"
        style={{ cursor: "pointer" }}
        onClick={goBack}
      >
        <ArrowBackIosIcon />
        <Typography variant="h4" style={{ color: "var(--color-primary)" }}>
          {t("UserDetails.backToSearch")}
        </Typography>
      </Box>

      <Box
        mt={7}
        mb={5}
        display="flex"
        alignItems="center"
        justifyContent="center"
        overflow="hidden"
        position="relative"
      >
        <Typography
          variant="h3"
          style={{
            color: "var(--color-primary)",
            backgroundColor: "#f2f2f2",
            zIndex: 2,
            paddingLeft: 20,
            paddingRight: 20,
          }}
        >
          {t("Search.action")}
        </Typography>
        <Box
          width="100%"
          height="1px"
          position="absolute"
          bgcolor="rgba(224, 224, 224, 1)"
        />
      </Box>

      <Typography
        variant="h4"
        style={{
          color: "var(--color-primary)",
          marginBottom: 20,
        }}
      >
        {t("UserDetails.membershipInformation")}
      </Typography>

      {userData && (
        <Box
          mb={7}
          display="flex"
          justifyContent="space-between"
          className="action-row"
        >
          <Box display="flex">
            {membershipInfo.map(({ key, label, value }) => (
              <div
                key={value ?? key}
                className="info-column"
                style={{ height: "fit-content" }}
              >
                <div className="key">{label}</div>
                {key === "membership_active" ? (
                  renderStatus()
                ) : key === "membership_expiry" ? (
                  <div className="value">
                    {(() => {
                      if (value == null || value === "") return null;
                      const m = moment(value);
                      return m.isValid() ? m.format("DD/MM/YYYY") : value;
                    })()}
                  </div>
                ) : (
                  <div className="value">{value ?? userData[key]}</div>
                )}
              </div>
            ))}
            {hasCreditCard && (
              <>
                <div className="info-column" style={{ height: "fit-content" }}>
                  <div className="key">{t("UserDetails.cardNumber")}</div>
                  <div className="value">
                    {cardDetails?.number?.match(/.{1,4}/g).join(" ")}
                  </div>
                </div>
                <div className="info-column" style={{ height: "fit-content" }}>
                  <div className="key">{t("UserDetails.cardExpirationDate")}</div>
                  <div className="value">
                    {cardDetails?.expDate?.match(/.{1,2}/g).join("/")}
                  </div>
                </div>
              </>
            )}
          </Box>

          <Box
            display="flex"
            flexDirection="column"
            color="var(--color-primary)"
          >
            {userName?.trim()?.length > 0 && (
              <Box display="flex" alignItems="center" mb={4}>
                <PermIdentityOutlinedIcon />
                <Typography
                  variant="h5"
                  style={{
                    marginLeft: 12,
                  }}
                >
                  {userName}
                </Typography>
              </Box>
            )}

            <Box display="flex" alignItems="center">
              <EmailOutlinedIcon />
              <Typography
                variant="h5"
                style={{
                  marginLeft: 12,
                }}
              >
                {userData?.primary_email}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}

      <Box mb={7} display="flex" flexDirection={{ xs: "column", sm: "row" }}>
        <Button
          startIcon={<CancelIcon />}
          className="button cancel"
          onClick={onPressCancelMembership}
        >
          {t("UserDetails.cancelMembership")}
        </Button>
        {scheduledOrder && (
          <Button
            startIcon={<CancelIcon />}
            className="button cancel"
            onClick={onPressCancelRegistration}
          >
            {t("UserDetails.cancelRegistration")}
          </Button>
        )}
        <Button
          onClick={onPressMerge}
          startIcon={<MergeTypeIcon />}
          className="button"
        >
          {t("UserDetails.mergeFromOtherAccount")}
        </Button>
        <Button
          onClick={onPressOfflinePayment}
          startIcon={<MonetizationOnIcon />}
          className="button"
        >
          {t("UserDetails.offlinePayment")}
        </Button>
        <Button
          onClick={onPressCalculatePrice}
          startIcon={<MonetizationOnOutlinedIcon />}
          className="button"
        >
          {t("UserDetails.calculatePrice")}
        </Button>

        {isEditablePayment && (
          <Button
            onClick={onPressEditPayment}
            startIcon={<EditIcon />}
            className="button"
          >
            {t("UserDetails.editPayment")}
          </Button>
        )}

        {hasSpecial ? (
          <Button
            onClick={onPressDeleteSpecial}
            startIcon={<DeleteIcon />}
            className="button cancel"
          >
            {t("UserDetails.deleteSpecial")}
          </Button>
        ) : (
          <Button
            onClick={onPressAddSpecial}
            startIcon={<AddIcon />}
            className="button"
          >
            {t("UserDetails.addSpecial")}
          </Button>
        )}
        {hasCreditCard && (
          <Button
            onClick={onUpdateCardPress}
            disabled={isUpdatingCard}
            startIcon={<EditIcon />}
            className="button"
          >
            {t("UserDetails.updateCard")}
          </Button>
        )}
        {userData?.spouse_keycloak_id ? (
          <Button
            startIcon={<CancelIcon />}
            className="button cancel"
            onClick={onPressRemoveSpouse}
          >
            {t("UserDetails.removeSpouse")}
          </Button>
        ) : (
          <Button
            onClick={onPressSetSpouse}
            startIcon={<AddIcon />}
            className="button"
          >
            {t("UserDetails.setSpouse")}
          </Button>
        )}
      </Box>

      <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
        <Tab label={t("UserDetails.flatView")} />
        <Tab label={t("UserDetails.treeView")} />
      </Tabs>

      <div hidden={activeTab !== 0}>{renderFlatView()}</div>
      <div hidden={activeTab !== 1}>{renderTree()}</div>

      <Box
        mt={7}
        mb={5}
        display="flex"
        alignItems="center"
        justifyContent="center"
        overflow="hidden"
        position="relative"
      >
        <Typography
          variant="h3"
          style={{
            color: "var(--color-primary)",
            backgroundColor: "#f2f2f2",
            zIndex: 2,
            paddingLeft: 20,
            paddingRight: 20,
          }}
        >
          {t("UserDetails.comments")}
        </Typography>
        <Box
          width="100%"
          height="1px"
          position="absolute"
          bgcolor="rgba(224, 224, 224, 1)"
        />
      </Box>

      {!comments || !comments?.length ? (
        <Box p={4} bgcolor="#FFF" borderBottom="1px solid #e0e0e0">
          <Typography variant="body2" align="center">
            {t("UserDetails.noAdminCommentsYet")}
          </Typography>
        </Box>
      ) : null}

      {comments?.map(
        ({ id, created_at, author_name, content, author_keycloak_id }) => (
          <Box mb={7} display="flex" flexDirection="row" key={id}>
            <Avatar sx={{ width: 40, height: 40 }}>
              {author_name?.slice(0, 1)}
            </Avatar>
            <Box ml={3}>
              <Typography variant="h6">{author_name}</Typography>
              <Typography variant="body2" style={{ color: "gray" }}>
                {moment(created_at).format("DD-MM-YYYY HH:MM:SS")}
              </Typography>
              <Box
                display="flex"
                flexDirection="row"
                alignItems="end"
                gridGap={10}
              >
                <Box
                  mt={2}
                  px={3}
                  py={1}
                  border={0.5}
                  bgcolor="#FFF"
                  borderRadius={3}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    style={{ whiteSpace: "pre-line" }}
                  >
                    {content}
                  </Typography>
                </Box>
                {currentUser?.keycloak_id === author_keycloak_id ? (
                  <DeleteForeverIcon
                    onClick={() => onDeleteNoteClick(id)}
                    style={{ color: "red", cursor: "pointer" }}
                  />
                ) : null}
              </Box>
            </Box>
          </Box>
        )
      )}

      <Box mt={10} position="relative">
        <Controller
          name="note"
          control={noteControl}
          render={({ field: { onChange, value } }) => (
            <TextField
              rows={3}
              fullWidth
              multiline
              value={value}
              variant="outlined"
              onChange={onChange}
              className="comment-field"
              label={t("UserDetails.addComment")}
              style={{ backgroundColor: "#FFF" }}
            />
          )}
        />
        <Button
          color="primary"
          variant="contained"
          onClick={onAddNoteClick}
          style={{ position: "absolute", bottom: 1, right: 1 }}
          endIcon={
            <SendIcon
              style={{
                transform: "rotate(-45deg) translateY(-4px)",
                marginLeft: 3,
              }}
            />
          }
        >
          {t("UserDetails.send")}
        </Button>
      </Box>

      <Confirmation
        onPressConfirm={confirmationInfo.onConfirm}
        useModal={confirmationModal}
        title={t("UserDetails.beCareful")}
        description={confirmationInfo.desc}
        confirmBtnTitle={confirmationInfo.btnTitle}
      />
      <MergeAccounts useModal={mergeAccountsModal} callback={refreshUserInfo} />
      <OfflinePayment
        ref={paymentModalRef}
        useModal={offlinePaymentModal}
        keycloakId={userData?.keycloak_id}
      />
      <AddSpecialEntry
        useModal={addSpecialModal}
        email={userData?.primary_email}
        keycloakId={userData?.keycloak_id}
      />
      <PriceCalculatorModal
        useModal={priceCalculatorModal}
        keycloakId={userData?.keycloak_id}
      />
      <SpouseModal
        useModal={spouseModal}
        onSetSpouse={onSetSpouse}
        setSelectedSpouse={setSelectedSpouse}
        selectedSpouse={selectedSpouse}
      />
      <Snackbar
        open={alert.visible}
        onClose={onHideAlert}
        autoHideDuration={4000}
      >
        <Alert severity={alert.type} variant="filled">
          {alert.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
