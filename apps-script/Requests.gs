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
