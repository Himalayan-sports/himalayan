/**
 * PrivateData.gs - private training and match data, and the shared add/edit/delete logic.
 */

/**
 * Pure: rows a profile may see.
 * admin: all. coach: rows of own sports. player: own sport, and own team (or rows for all teams of the sport).
 */
function filterRowsForProfile_(profile, rows) {
  return rows.filter(function (r) {
    var sport = String(r.sport).toLowerCase();
    var team = String(r.team).toLowerCase();
    if (profile.role === ROLES.ADMIN) return true;
    if (!hasSportAccess_(profile, sport, 'view')) return false;
    if (profile.role === ROLES.COACH) return true;
    if (profile.role !== ROLES.PLAYER) return false;
    if (team === '') return true; // row is for every team of the sport
    return (profile.memberships || []).some(function (m) { return m.sport === sport && m.team === team; });
  });
}

/** Pure: yyyy-MM-dd text plus n days (UTC arithmetic, no time zone effects). */
function addDaysText_(dateText, n) {
  var p = String(dateText).split('-');
  var d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + n));
  return d.toISOString().slice(0, 10);
}

function isRealDate_(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  var p = text.split('-').map(Number);
  var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
}

/** Pure: hides matches older than 14 days, upcoming first (soonest first), then recent past (newest first). */
function prepareMatches_(rows, todayText) {
  var cutoff = addDaysText_(todayText, -LIMITS.HIDE_MATCHES_AFTER_DAYS);
  var upcoming = [];
  var past = [];
  rows.forEach(function (r) {
    var d = String(r.date);
    if (!isRealDate_(d)) {
      upcoming.push(r); // unreadable date: keep visible so it can be fixed
      return;
    }
    if (d < cutoff) return;
    (d >= todayText ? upcoming : past).push(r);
  });
  var key = function (r) { return String(r.date) + ' ' + String(r.time); };
  upcoming.sort(function (a, b) { return key(a) < key(b) ? -1 : 1; });
  past.sort(function (a, b) { return key(a) < key(b) ? 1 : -1; });
  return upcoming.concat(past);
}

/** Pure: training sorted by weekday then start time. */
function sortTraining_(rows) {
  var idx = function (r) {
    var i = DAYS.indexOf(String(r.day).toLowerCase());
    return i === -1 ? 99 : i;
  };
  return rows.slice().sort(function (a, b) {
    if (idx(a) !== idx(b)) return idx(a) - idx(b);
    return String(a.startTime) < String(b.startTime) ? -1 : 1;
  });
}

function stripRow_(name, r) {
  var o = {};
  COLUMNS[name].forEach(function (c) { o[c] = String(r[c]); });
  return o;
}

/** Action "getPrivateData". Any signed-in role; the rows are filtered on the server. */
function actionGetPrivateData(body) {
  var profile = requireSession(body.sessionToken);
  requireRole(profile, ROLE_LIST);
  var training = sortTraining_(filterRowsForProfile_(profile, readRows_(SHEETS.TRAINING, true)))
    .map(function (r) { return stripRow_(SHEETS.TRAINING, r); });
  var matches = prepareMatches_(filterRowsForProfile_(profile, readRows_(SHEETS.INTERNAL_MATCHES, true)), todayKey_())
    .map(function (r) { return stripRow_(SHEETS.INTERNAL_MATCHES, r); });
  return okResponse_({ training: training, matches: matches });
}

/**
 * Shared add / edit / delete for Training and InternalMatches.
 * body.op: "add" | "edit" | "delete". Coach: own sports only. Admin: all. A row's sport cannot be changed.
 */
function manageRow_(sheetName, body, validate) {
  var profile = requireSession(body.sessionToken);
  requireRole(profile, [ROLES.COACH, ROLES.ADMIN]);
  var op = typeof body.op === 'string' ? body.op : '';
  if (['add', 'edit', 'delete'].indexOf(op) === -1) fail_(MESSAGES.INVALID_REQUEST, 'invalid');

  var clean = null;
  if (op !== 'delete') {
    var v = validate(body);
    if (!v.ok) fail_(v.error, 'invalid');
    clean = v.clean;
    requireSportAccess(profile, clean.sport, 'manage');
  }
  var id = cleanString(body.id, LIMITS.FIELD.id);

  return withLock(function () {
    if (op === 'add') {
      clean.id = generateId(sheetName === SHEETS.TRAINING ? 'trn' : 'mat');
      appendRow_(sheetName, clean);
      return okResponse_({ id: clean.id });
    }
    var existing = null;
    readRows_(sheetName).forEach(function (r) {
      if (id && String(r.id) === id) existing = r;
    });
    // Same answer for "not found" and "another sport's row": nothing is revealed.
    if (!existing) fail_(MESSAGES.FORBIDDEN, 'forbidden');
    requireSportAccess(profile, String(existing.sport).toLowerCase(), 'manage');
    if (op === 'delete') {
      deleteRow_(sheetName, existing._row);
      return okResponse_();
    }
    if (clean.sport !== String(existing.sport).toLowerCase()) fail_(MESSAGES.FORBIDDEN, 'forbidden');
    clean.id = String(existing.id);
    updateRow_(sheetName, existing._row, clean);
    return okResponse_({ id: clean.id });
  });
}

/** Helpers for validators (pure). Returns cleaned text, or null when too long or formula-like. */
function textField_(value, max, required) {
  if (value === undefined || value === null || value === '') return required ? null : '';
  if (typeof value !== 'string') return null;
  if (tooLong(value, max)) return null;
  var s = cleanString(value, max);
  if (required && !s) return null;
  if (s && looksLikeFormula_(s)) return null;
  return s;
}

function isValidTime_(t) {
  return typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
}
