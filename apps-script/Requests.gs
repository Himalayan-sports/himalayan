/**
 * Requests.gs - join requests.
 */

/**
 * Pure validation of a join request body (tested in Tests.gs).
 * Returns {ok:true, clean:{...}} or {ok:false, error:"message"}.
 */
function validateJoinRequest(body) {
  var bad = { ok: false, error: MESSAGES.INVALID_REQUEST };
  if (!body || typeof body !== 'object') return bad;
  var F = LIMITS.FIELD;

  // Reject, do not silently cut, values that are too long.
  var textFields = ['name', 'email', 'phone', 'sport', 'team', 'level'];
  for (var i = 0; i < textFields.length; i++) {
    var v = body[textFields[i]];
    if (typeof v !== 'string' || !v.trim()) return bad;
    if (tooLong(v, F[textFields[i]])) return bad;
  }

  var ageCheck = checkAge(body.age);
  if (ageCheck.underAge) return { ok: false, error: MESSAGES.UNDER_AGE };
  if (!ageCheck.valid) return bad;

  var years = typeof body.yearsPlayed === 'number' ? body.yearsPlayed : (typeof body.yearsPlayed === 'string' && /^\s*\d{1,2}\s*$/.test(body.yearsPlayed) ? Number(body.yearsPlayed) : NaN);
  if (!isFinite(years) || years % 1 !== 0 || years < 0 || years > LIMITS.MAX_YEARS_PLAYED) return bad;

  if (body.consent !== true) return bad;

  var email = normalizeEmail(body.email);
  if (!isValidEmail(email)) return bad;

  var sport = cleanString(body.sport, F.sport).toLowerCase();
  if (ADULT_SPORTS.indexOf(sport) === -1) return bad;
  var team = cleanString(body.team, F.team).toLowerCase();
  if (TEAMS.indexOf(team) === -1) return bad;
  var level = cleanString(body.level, F.level).toLowerCase();
  if (LEVELS.indexOf(level) === -1) return bad;

  var phone = cleanString(body.phone, F.phone);
  if (!/^[0-9+()\-\s.]{5,30}$/.test(phone) || !/\d{5,}/.test(phone.replace(/\D/g, ''))) return bad;

  var name = cleanString(body.name, F.name);
  if (name.length < 2) return bad;

  return {
    ok: true,
    clean: { name: name, age: ageCheck.age, email: email, phone: phone, sport: sport, team: team, yearsPlayed: years, level: level }
  };
}

function rateKey_(email) {
  return 'rl_' + sha256Hex(email + '|' + todayKey_());
}

/** Action "joinRequest" (public). */
function actionJoinRequest(body) {
  // Honeypot: pretend success, save nothing.
  if (body && typeof body.website === 'string' && body.website.trim() !== '') return okResponse_();

  var v = validateJoinRequest(body);
  if (!v.ok) fail_(v.error, 'invalid');
  var req = v.clean;

  var saved = withLock(function () {
    // Rate limit per email per day. Cached count, protected by the lock.
    var cache = CacheService.getScriptCache();
    var key = rateKey_(req.email);
    var count = Number(cache.get(key)) || 0;
    if (count >= LIMITS.MAX_REQUESTS_PER_EMAIL_PER_DAY) fail_(MESSAGES.TOO_MANY, 'rate');
    cache.put(key, String(count + 1), 24 * 60 * 60);

    // No second pending request for the same email and sport: answer ok, save nothing.
    var rows = readRows_(SHEETS.JOIN_REQUESTS);
    for (var i = 0; i < rows.length; i++) {
      if (normalizeEmail(String(rows[i].email)) === req.email &&
          String(rows[i].sport).toLowerCase() === req.sport &&
          String(rows[i].status) === REQUEST_STATUS.PENDING) {
        return false;
      }
    }

    appendRow_(SHEETS.JOIN_REQUESTS, {
      id: generateId('req'),
      createdAt: nowText_(),
      name: req.name,
      age: req.age,
      email: req.email,
      phone: req.phone,
      sport: req.sport,
      team: req.team,
      yearsPlayed: req.yearsPlayed,
      level: req.level,
      status: REQUEST_STATUS.PENDING,
      reviewedBy: '',
      notes: ''
    });
    return true;
  });

  // A duplicate looks the same to the visitor (no information leak) and sends no second email.
  if (saved) sendJoinRequestNotification(req);
  return okResponse_();
}

// ---------------------------------------------------------------------------
// Review (coach for own sports, admin for all)
// ---------------------------------------------------------------------------

function requestForOutput_(r) {
  return {
    id: String(r.id), createdAt: String(r.createdAt), name: String(r.name), age: Number(r.age) || 0,
    email: String(r.email), phone: String(r.phone), sport: String(r.sport), team: String(r.team),
    yearsPlayed: Number(r.yearsPlayed) || 0, level: String(r.level), status: String(r.status),
    reviewedBy: String(r.reviewedBy), reviewedAt: String(r.reviewedAt)
  };
}

/**
 * Pure: which requests a profile may see. Pending ones always; reviewed ones only when recent
 * (cutoffText is a yyyy-MM-dd text; compared with reviewedAt or createdAt). Newest first, pending first.
 */
function selectRequestsForProfile_(profile, rows, cutoffText) {
  var out = rows.filter(function (r) {
    if (!hasSportAccess_(profile, String(r.sport).toLowerCase(), 'manage')) return false;
    if (String(r.status) === REQUEST_STATUS.PENDING) return true;
    var when = String(r.reviewedAt || r.createdAt);
    return when.slice(0, 10) >= cutoffText;
  });
  out.sort(function (a, b) {
    var pa = String(a.status) === REQUEST_STATUS.PENDING ? 0 : 1;
    var pb = String(b.status) === REQUEST_STATUS.PENDING ? 0 : 1;
    if (pa !== pb) return pa - pb;
    return String(b.createdAt) < String(a.createdAt) ? -1 : 1;
  });
  return out;
}

/** Action "listRequests". */
function actionListRequests(body) {
  var profile = requireSession(body.sessionToken);
  requireRole(profile, [ROLES.COACH, ROLES.ADMIN]);
  var cutoff = addDaysText_(todayKey_(), -LIMITS.RECENT_REQUEST_DAYS);
  var list = selectRequestsForProfile_(profile, readRows_(SHEETS.JOIN_REQUESTS, true), cutoff).map(requestForOutput_);
  return okResponse_({ requests: list });
}

/**
 * Pure rules for a review. Throws HscError when not allowed.
 * existingUser is the Users row with the same email (or null).
 */
function assertCanReview_(profile, request, decision, existingUser) {
  if (decision !== 'approve' && decision !== 'reject') fail_(MESSAGES.INVALID_REQUEST, 'invalid');
  if (!request) fail_(MESSAGES.FORBIDDEN, 'forbidden'); // same answer as "not yours": no hints
  requireRole(profile, [ROLES.COACH, ROLES.ADMIN]);
  requireSportAccess(profile, String(request.sport).toLowerCase(), 'manage');
  if (String(request.status) !== REQUEST_STATUS.PENDING) fail_(MESSAGES.ALREADY_REVIEWED, 'reviewed');
  if (decision === 'approve' && existingUser &&
      String(existingUser.status).toLowerCase() === USER_STATUS.DISABLED && profile.role !== ROLES.ADMIN) {
    fail_(MESSAGES.REENABLE, 'forbidden');
  }
}

/** Action "reviewRequest": body {requestId, decision: "approve"|"reject", note?}. */
function actionReviewRequest(body) {
  var profile = requireSession(body.sessionToken);
  requireRole(profile, [ROLES.COACH, ROLES.ADMIN]);
  var id = cleanString(body.requestId, LIMITS.FIELD.id);
  var decision = typeof body.decision === 'string' ? body.decision : '';
  if (typeof body.note === 'string' && tooLong(body.note, LIMITS.FIELD.note)) fail_(MESSAGES.INVALID_REQUEST, 'invalid');
  var note = cleanString(body.note, LIMITS.FIELD.note);
  if (note && looksLikeFormula_(note)) fail_(MESSAGES.INVALID_REQUEST, 'invalid');

  var approvedFor = withLock(function () {
    var request = null;
    readRows_(SHEETS.JOIN_REQUESTS).forEach(function (r) {
      if (id && String(r.id) === id) request = r;
    });
    var existing = request ? findUserByEmail(String(request.email)) : null;
    assertCanReview_(profile, request, decision, existing);

    var now = nowText_();
    var cols = COLUMNS.JoinRequests;
    var sheet = getSheet_(SHEETS.JOIN_REQUESTS);
    var set = function (col, value) {
      sheet.getRange(request._row, cols.indexOf(col) + 1).setValue(safeCell(value));
    };
    var approved = decision === 'approve';

    if (approved) {
      var email = normalizeEmail(String(request.email));
      if (!existing) {
        appendRow_(SHEETS.USERS, {
          id: generateId('usr'), fullName: String(request.name), email: email, role: ROLES.PLAYER,
          sport: String(request.sport), team: String(request.team), status: USER_STATUS.INVITED, createdAt: now
        });
      } else {
        var uc = COLUMNS.Users;
        var usheet = getSheet_(SHEETS.USERS);
        var role = String(existing.role).toLowerCase();
        // Only players get their sport and team updated; coach and admin rows keep their data.
        if (role === ROLES.PLAYER) {
          usheet.getRange(existing._row, uc.indexOf('sport') + 1).setValue(safeCell(String(request.sport)));
          usheet.getRange(existing._row, uc.indexOf('team') + 1).setValue(safeCell(String(request.team)));
        }
        if (String(existing.status).toLowerCase() === USER_STATUS.DISABLED) {
          usheet.getRange(existing._row, uc.indexOf('status') + 1).setValue(USER_STATUS.INVITED); // admin only (checked above)
        }
      }
    }
    set('status', approved ? REQUEST_STATUS.APPROVED : REQUEST_STATUS.REJECTED);
    set('reviewedBy', profile.email);
    set('reviewedAt', now);
    if (note) set('notes', note);
    return approved ? { email: String(request.email), name: String(request.name) } : null;
  });

  // Approval email goes to the player. Rejected requests are never emailed.
  if (approvedFor) sendApprovalEmail(approvedFor.email, approvedFor.name);
  return okResponse_();
}
