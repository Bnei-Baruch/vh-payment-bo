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

const quoted = (c) => (c.includes('"') ? `"${c.replace(/"/g, '""')}"` : c); // a stray " would otherwise open a quoted field
export const toTsv = (rows) => rows.map((r) => r.map(quoted).join("\t")).join("\n");
