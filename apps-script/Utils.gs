/**
 * Utils.gs - small helpers. Pure helpers (no Google services) are tested in Tests.gs.
 */

/** Error with a safe, user-facing message. Anything else becomes the generic message. */
function HscError(message, code) {
  this.name = 'HscError';
  this.message = message;
  this.code = code || 'error';
}
HscError.prototype = Object.create(Error.prototype);
HscError.prototype.constructor = HscError;

function fail_(message, code) {
  throw new HscError(message, code);
}

/** JSON response. Always {ok, data?, error?}. */
function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function okResponse_(data, extra) {
  var out = { ok: true };
  if (data !== undefined) out.data = data;
  if (extra) {
    for (var k in extra) out[k] = extra[k];
  }
  return out;
}

function errorResponse_(message) {
  return { ok: false, error: message || MESSAGES.GENERIC_ERROR };
}

/** Random-looking id, e.g. "req_3f9a1c7e2b4d". Not secret. */
function generateId(prefix) {
  return (prefix || 'id') + '_' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
}

/** Long random token (about 244 random bits), used for sessions. */
function generateToken() {
  return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
}

/** SHA-256 hex of a string (used so raw tokens are never cache keys). */
function sha256Hex(text) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8);
  return bytes.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

/** Trim, strip control characters (including line breaks), collapse spaces, limit length. */
function cleanString(value, maxLen) {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') return '';
  var s = String(value).replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim();
  if (maxLen && s.length > maxLen) s = s.slice(0, maxLen).trim();
  return s;
}

/** True when the value is a string longer than the limit (so it can be rejected, not cut). */
function tooLong(value, maxLen) {
  return typeof value === 'string' && value.trim().length > maxLen;
}

/** Spreadsheet formula injection guard: text starting with = + - @ gets a leading apostrophe. */
function safeCell(value) {
  if (typeof value !== 'string') return value;
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function normalizeEmail(email) {
  return cleanString(email, LIMITS.FIELD.email).toLowerCase();
}

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  var e = email.trim();
  if (e.length < 5 || e.length > LIMITS.FIELD.email) return false;
  return /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/.test(e);
}

/** Age rule: a whole number from MIN_AGE up to MAX_AGE. Returns {valid, underAge}. */
function checkAge(value) {
  var n = typeof value === 'number' ? value : (typeof value === 'string' && /^\s*\d{1,3}\s*$/.test(value) ? Number(value) : NaN);
  if (!isFinite(n) || n % 1 !== 0 || n < 0 || n > LIMITS.MAX_AGE) return { valid: false, underAge: false };
  if (n < LIMITS.MIN_AGE) return { valid: false, underAge: true };
  return { valid: true, underAge: false, age: n };
}

/** Today as yyyy-MM-dd in the club time zone. */
function todayKey_() {
  return Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd');
}

function nowText_() {
  return Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd'T'HH:mm:ss");
}

/** Runs fn while holding the script lock. Use around every sheet write. */
function withLock(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(LIMITS.LOCK_WAIT_MS)) fail_(MESSAGES.BUSY, 'busy');
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function getProp_(key) {
  return PropertiesService.getScriptProperties().getProperty(key) || '';
}

/** The Sheet: bound spreadsheet, or SPREADSHEET_ID from Script Properties. */
function getSpreadsheet_() {
  var id = getProp_(PROP.SPREADSHEET_ID);
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function getSheet_(name) {
  var sheet = getSpreadsheet_().getSheetByName(name);
  if (!sheet) fail_(MESSAGES.GENERIC_ERROR, 'setup');
  return sheet;
}

/** Reads all rows of a sheet as objects (keys from COLUMNS). Adds _row (sheet row number). */
function readRows_(name, asText) {
  var cols = COLUMNS[name];
  var sheet = getSheet_(name);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var range = sheet.getRange(2, 1, last - 1, cols.length);
  // asText: values exactly as shown in the Sheet (no Date objects for dates and times).
  var values = asText ? range.getDisplayValues() : range.getValues();
  return values.map(function (row, i) {
    var o = { _row: i + 2 };
    cols.forEach(function (c, j) {
      o[c] = row[j];
    });
    return o;
  });
}

/** Appends one object as a row (values cleaned against formula injection). Caller holds the lock. */
function appendRow_(name, obj) {
  var cols = COLUMNS[name];
  var row = cols.map(function (c) {
    var v = obj[c];
    return v === undefined || v === null ? '' : safeCell(v);
  });
  getSheet_(name).appendRow(row);
}

/** Overwrites one row (sheet row number) with the object's values (cleaned). Caller holds the lock. */
function updateRow_(name, rowNumber, obj) {
  var cols = COLUMNS[name];
  var row = cols.map(function (c) {
    var v = obj[c];
    return v === undefined || v === null ? '' : safeCell(v);
  });
  getSheet_(name).getRange(rowNumber, 1, 1, cols.length).setValues([row]);
}

/** Deletes one row (sheet row number). Caller holds the lock. */
function deleteRow_(name, rowNumber) {
  getSheet_(name).deleteRow(rowNumber);
}

/** Text that must not start like a formula. */
function looksLikeFormula_(s) {
  return /^[=+\-@]/.test(s);
}
