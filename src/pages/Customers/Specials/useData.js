/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";

import moment from "moment";
import {
  Button,
  CircularProgress,
  TableCell,
  TableRow,
} from "@material-ui/core";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import DeleteForeverIcon from "@material-ui/icons/DeleteForever";

import {
  defaultTableOptions,
  rowsPerPageOptions,
} from "../../../constants/table";
import { useModal } from "../../../hooks";
import { Enter } from "../../../constants/formData";
import {
  fetchSpecials,
  removeSpecialEntry,
  searchSpecials,
} from "../../../redux/actions/customersActions";

export const useData = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const confirmationModal = useModal();
  const addEntryModal = useModal();
  const [searchQuery, setSearchQuery] = useState("");
  const [queryType, setQueryType] = useState("email");
  const [selectedEntryId, setSlectedEntryId] = useState();
  const { specials, loading } = useSelector((state) => state.customersReducer);

  // Search results are short and come back whole; the full list is paged by
  // the server.
  const pagingOptions = specials.paged
    ? {
        serverSide: true,
        pagination: true,
        count: specials.totalCount,
        page: Math.floor(specials.skip / specials.limit),
        rowsPerPage: specials.limit,
        rowsPerPageOptions,
        onTableChange: (action, tableState) => {
          const limit = tableState.rowsPerPage;
          if (action === "changePage") {
            dispatch(fetchSpecials(limit, tableState.page * limit));
          } else if (action === "changeRowsPerPage") {
            dispatch(fetchSpecials(limit, 0));
          }
        },
      }
    : {};

  const tableOptions = {
    ...defaultTableOptions,
    ...pagingOptions,
    customRowRender: (values, idx) => {
      const timeHasPassed = moment(specials.list[idx].end_date).isBefore(
        moment(new Date())
      );

      return (
        <TableRow
          key={specials.list[idx].id}
          style={{
            fontStyle: timeHasPassed ? "italic" : "normal",
            background: timeHasPassed ? "#f3dfe3" : "#fff",
          }}
        >
          {values.map((el, i) => (
            <TableCell key={`${i}${specials.list[idx].id}`}>{el}</TableCell>
          ))}
        </TableRow>
      );
    },
    textLabels: {
      body: {
        noMatch: loading ? (
          <CircularProgress size={20} color="inherit" />
        ) : (
          t("Specials.noRecords")
        ),
      },
    },
  };

  const tableColumns = [
    {
      name: "email",
      label: t("Specials.email"),
    },
    {
      name: "keycloak_id",
      label: t("Specials.keycloakId"),
    },
    {
      name: "start_date",
      label: t("Specials.startDate"),
      options: {
        customBodyRender: (value) => (
          <>{moment(value).format("DD-MM-YYYY HH:mm:ss")}</>
        ),
      },
    },
    {
      name: "end_date",
      label: t("Specials.endDate"),
      options: {
        customBodyRender: (value) => (
          <>{moment(value).format("DD-MM-YYYY HH:mm:ss")}</>
        ),
      },
    },
    {
      name: "created_at",
      label: t("Specials.createdAt"),
      options: {
        customBodyRender: (value) => (
          <>{moment(value).format("DD-MM-YYYY HH:mm:ss")}</>
        ),
      },
    },
    {
      name: "category",
      label: t("Specials.category"),
    },
    {
      name: "subcategory",
      label: t("Specials.subCategory"),
    },
    {
      name: "id",
      label: t("Specials.remove"),
      options: {
        customBodyRender: (id, { rowIndex }) => {
          const timeHasPassed = moment(
            specials.list[rowIndex].end_date
          ).isBefore(moment(new Date()));

          return (
            timeHasPassed || (
              <Button
                variant="outlined"
                style={{
                  borderColor: "var(--color-red)",
                  color: "var(--color-red)",
                }}
                startIcon={<DeleteForeverIcon />}
                onClick={() => onPressRemove(id)}
              >
                {t("Specials.remove")}
              </Button>
            )
          );
        },
      },
    },
  ];

  useEffect(() => {
    onPressSearch();
  }, [queryType]);

  // An empty search shows the first page of every special, as on page load.
  const onPressSearch = () => {
    dispatch(searchSpecials(searchQuery.trim(), queryType));
  };

  const onPressRemove = (id) => {
    confirmationModal.showModal();
    setSlectedEntryId(id);
  };

  const onKeyDown = (e) => {
    if (e.key === Enter) {
      onPressSearch();
    }
  };

  const onRemoveEntry = () => {
    if (selectedEntryId) {
      dispatch(
        removeSpecialEntry(selectedEntryId, confirmationModal.hideModal)
      );
    }
  };

  return {
    onKeyDown,
    tableData: specials.list,
    queryType,
    searchQuery,
    tableColumns,
    tableOptions,
    setQueryType,
    addEntryModal,
    onPressSearch,
    onRemoveEntry,
    setSearchQuery,
    confirmationModal,
  };
};
