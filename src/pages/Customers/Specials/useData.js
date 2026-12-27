/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useRef, useState } from "react";

import moment from "moment";
import {
  Button,
  CircularProgress,
  TableCell,
  TableRow,
} from "@material-ui/core";
import { useTranslation } from "react-i18next";
import { useHistory, useLocation } from "react-router-dom";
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
import { pageFromQuery, queryForPage } from "./pageQuery";

const formatDate = (value) =>
  value ? moment(value).format("DD-MM-YYYY HH:mm:ss") : "—";

export const useData = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const confirmationModal = useModal();
  const addEntryModal = useModal();
  const [searchQuery, setSearchQuery] = useState("");
  const [queryType, setQueryType] = useState("email");
  const [selectedEntryId, setSlectedEntryId] = useState();
  const { specials, loading } = useSelector((state) => state.customersReducer);
  const history = useHistory();
  const location = useLocation();
  const specialsOnOpen = useRef(specials);
  const isFirstRender = useRef(true);
  const isFirstLocation = useRef(true);

  const page = Math.floor(specials.skip / specials.limit);
  const goToPage = (limit, pageIndex) =>
    dispatch(fetchSpecials(limit, pageIndex * limit));

  // Search results are short and come back whole; the full list is paged by
  // the server. The same pager is shown above and below the table.
  const pager = specials.paged
    ? {
        count: specials.totalCount,
        page,
        rowsPerPage: specials.limit,
        rowsPerPageOptions,
        onChangePage: (e, pageIndex) => goToPage(specials.limit, pageIndex),
        onChangeRowsPerPage: (e) => goToPage(Number(e.target.value), 0),
      }
    : null;

  const pagingOptions = pager
    ? {
        serverSide: true,
        pagination: true,
        count: pager.count,
        page: pager.page,
        rowsPerPage: pager.rowsPerPage,
        rowsPerPageOptions,
        onTableChange: (action, tableState) => {
          if (action === "changePage") {
            goToPage(tableState.rowsPerPage, tableState.page);
          } else if (action === "changeRowsPerPage") {
            goToPage(tableState.rowsPerPage, 0);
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
        customBodyRender: (value) => <>{formatDate(value)}</>,
      },
    },
    {
      name: "end_date",
      label: t("Specials.endDate"),
      options: {
        customBodyRender: (value) => <>{formatDate(value)}</>,
      },
    },
    {
      name: "created_at",
      label: t("Specials.createdAt"),
      options: {
        customBodyRender: (value) => <>{formatDate(value)}</>,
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

  // Show the page the URL names: on open, and on each navigation after that,
  // such as the sidebar link, which clears the query string.
  useEffect(() => {
    const { limit, skip } = pageFromQuery(location.search);
    if (isFirstLocation.current) {
      isFirstLocation.current = false;
    } else if (
      specials.paged &&
      specials.limit === limit &&
      specials.skip === skip
    ) {
      // Already shown: this is the effect below writing the page to the URL.
      return;
    } else {
      setSearchQuery("");
    }
    dispatch(fetchSpecials(limit, skip));
  }, [location]);

  // Once a page has loaded, the URL follows it. What was in the store when the
  // page opened is skipped: the URL is what is being loaded.
  useEffect(() => {
    if (specials === specialsOnOpen.current || !specials.paged) {
      return;
    }
    if (
      specials.list.length === 0 &&
      specials.totalCount > 0 &&
      specials.skip >= specials.totalCount
    ) {
      // A page past the end, e.g. from an old link: show the last one.
      const lastPage = Math.ceil(specials.totalCount / specials.limit) - 1;
      goToPage(specials.limit, lastPage);
      return;
    }
    const search = queryForPage(location.search, specials);
    if (search !== location.search) {
      history.replace({ search });
    }
  }, [specials]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (searchQuery.trim()) {
      onPressSearch();
    }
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
    pager,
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
