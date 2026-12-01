const day = (d) => d || ""; // the API sends YYYY-MM-DD; ISO is read as a date by every Excel / Sheets locale
// One line per cell; a leading = + - @ would run as a formula when opened in a spreadsheet.
const safe = (v) => {
  const s = String(v ?? "").replace(/[\t\r\n]+/g, " ").trim();
  return /^[=+\-@]/.test(s) ? `'${s}` : s;
};

// Header + one row per redemption, shared by the CSV download and the clipboard copy.
export const redemptionRows = (redemptions, t) => [
  ["firstName", "lastName", "email", "redeemedAt", "window", "revoked"].map((k) => t(`Coupons.${k}`)),
  ...redemptions.map((r) => [
    r.first_name, r.last_name, r.email || r.keycloak_id, day(r.redeemed_at),
    `${day(r.benefit_start)} – ${day(r.benefit_end)}`, r.revoked_at ? day(r.revoked_at) : "",
  ].map(safe)),
];

const BOM = String.fromCharCode(0xfeff); // lets Excel read Hebrew in a CSV

const quoted = (c) => (c.includes('"') ? `"${c.replace(/"/g, '""')}"` : c); // a stray " would otherwise open a quoted field
export const toTsv = (rows) => rows.map((r) => r.map(quoted).join("\t")).join("\n");

export const toCsv = (rows) => rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\r\n");

export const downloadCsv = (rows, filename) => {
  const url = URL.createObjectURL(new Blob([BOM + toCsv(rows)], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 40000); // Safari can drop a download whose URL is revoked right after the click
};
