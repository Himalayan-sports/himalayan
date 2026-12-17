/**
 * Auth.gs - Google sign-in, sessions, login/me/logout actions.
 * Google tokens and session tokens are never logged and never written to a sheet.
 */

/** Checks a Google ID token. Returns {email, name} or null. */
function verifyGoogleToken(idToken) {
  if (typeof idToken !== 'string' || !idToken || idToken.length > LIMITS.FIELD.idToken) return null;
  var clientId = getProp_(PROP.GOOGLE_CLIENT_ID);
  if (!clientId) return null;
  var res;
  try {
    res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), {
      method: 'get',
      muteHttpExceptions: true
    });
  } catch (err) {
    return null;
  }
  if (res.getResponseCode() !== 200) return null;
  var info;
  try {
    info = JSON.parse(res.getContentText());
  } catch (err) {
    return null;
  }
  return checkTokenInfo_(info, clientId, Math.floor(Date.now() / 1000));
}

/** Pure check of a tokeninfo payload (tested in Tests.gs). */
function checkTokenInfo_(info, clientId, nowSeconds) {
  if (!info || typeof info !== 'object') return null;
  if (info.aud !== clientId) return null;
  if (info.iss !== 'accounts.google.com' && info.iss !== 'https://accounts.google.com') return null;
  var exp = Number(info.exp);
  if (!isFinite(exp) || exp <= nowSeconds) return null;
  if (info.email_verified !== true && info.email_verified !== 'true') return null;
  var email = normalizeEmail(String(info.email || ''));
  if (!isValidEmail(email)) return null;
  return { email: email };
}

function sessionKey_(token) {
  return 'sess_' + sha256Hex(token);
}

/** Creates a session for the profile and returns the token. Stored in the cache for 6 hours. */
function createSession(profile) {
  var token = generateToken();
  var data = { email: profile.email, role: profile.role, sports: profile.sports };
  CacheService.getScriptCache().put(sessionKey_(token), JSON.stringify(data), LIMITS.SESSION_SECONDS);
  return token;
}

/** Returns {email, role, sports} or null. */
function getSession(token) {
  if (typeof token !== 'string' || token.length < 32 || token.length > LIMITS.FIELD.sessionToken) return null;
  var raw = CacheService.getScriptCache().get(sessionKey_(token));
  if (!raw) return null;
  try {
    var s = JSON.parse(raw);
    return s && s.email && s.role ? s : null;
  } catch (err) {
    return null;
  }
}

function destroySession(token) {
  if (typeof token === 'string' && token) CacheService.getScriptCache().remove(sessionKey_(token));
}

/**
 * Valid session AND the user still exists and may sign in. The role and sports are
 * re-read from the Sheet, so a role change or a disabled user takes effect at once.
 * Returns the fresh profile (with .token), or throws a "not signed in" error.
 */
function requireSession(token) {
  var session = getSession(token);
  if (!session) fail_(MESSAGES.NOT_SIGNED_IN, 'auth');
  var user = findUserByEmail(session.email);
  if (!user || !canSignIn_(user)) {
    destroySession(token);
    fail_(MESSAGES.NOT_SIGNED_IN, 'auth');
  }
  var profile = buildProfile_(user);
  profile.token = token;
  return profile;
}

function publicProfile_(profile) {
  return { name: profile.name, role: profile.role, sports: profile.sports, memberships: profile.memberships };
}

/** Action "login" (public): body {idToken}. */
function actionLogin(body) {
  var google = verifyGoogleToken(body.idToken);
  if (!google) fail_('Sign-in failed. Please try again.', 'auth');
  var user = findUserByEmail(google.email);
  if (!user || !canSignIn_(user)) fail_(MESSAGES.NOT_APPROVED, 'not_approved');

  if (String(user.status).toLowerCase() === USER_STATUS.INVITED) {
    withLock(function () {
      var col = COLUMNS.Users.indexOf('status') + 1;
      getSheet_(SHEETS.USERS).getRange(user._row, col).setValue(USER_STATUS.ACTIVE);
    });
  }
  var profile = buildProfile_(user);
  var token = createSession(profile);
  var pub = publicProfile_(profile);
  // The site's auth.js reads result.sessionToken, so it is also returned at the top level.
  var data = { sessionToken: token, name: pub.name, role: pub.role, sports: pub.sports, memberships: pub.memberships };
  return okResponse_(data, { sessionToken: token });
}

/** Action "me": checks the session is still valid. */
function actionMe(body) {
  var profile = requireSession(body.sessionToken);
  return okResponse_(publicProfile_(profile));
}

/** Action "logout": always ok. */
function actionLogout(body) {
  destroySession(body.sessionToken);
  return okResponse_();
}
