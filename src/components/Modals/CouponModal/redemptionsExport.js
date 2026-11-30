import moment from "moment";

const day = (d) => moment(d, "YYYY-MM-DD").format("DD-MM-YYYY");
// A leading = + - @ would run as a formula when the file or paste is opened in a spreadsheet.
const safe = (v) => (/^[=+\-@]/.test(String(v ?? "")) ? `'${v}` : String(v ?? ""));

// Header + one row per redemption, shared by the CSV download and the clipboard copy.
export const redemptionRows = (redemptions, t) => [
  ["firstName", "lastName", "email", "redeemedAt", "window", "revoked"].map((k) => t(`Coupons.${k}`)),
  ...redemptions.map((r) => [
    r.first_name, r.last_name, r.email, day(r.redeemed_at),
    `${day(r.benefit_start)} – ${day(r.benefit_end)}`, r.revoked_at ? day(r.revoked_at) : "",
  ].map(safe)),
];

export const toTsv = (rows) => rows.map((r) => r.map((c) => c.replace(/[\t\r\n]+/g, " ")).join("\t")).join("\n");

export const downloadCsv = (rows, filename) => {
  const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" })); // BOM: Excel reads Hebrew
  Object.assign(document.createElement("a"), { href: url, download: filename }).click();
  URL.revokeObjectURL(url);
};
