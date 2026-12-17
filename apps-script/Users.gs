/**
 * Users.gs - user lookup and role checks.
 */

function findUserByEmail(email) {
  var e = normalizeEmail(email);
  if (!e) return null;
  var rows = readRows_(SHEETS.USERS);
  for (var i = 0; i < rows.length; i++) {
    if (normalizeEmail(String(rows[i].email)) === e) return rows[i];
  }
  return null;
}

/** Only invited or active users may sign in. */
function canSignIn_(user) {
  var s = String(user.status).toLowerCase();
  return s === USER_STATUS.INVITED || s === USER_STATUS.ACTIVE;
}

/** Sport slugs of a coach, from the CoachSports sheet. */
function getCoachSports(email) {
  var e = normalizeEmail(email);
  var out = [];
  readRows_(SHEETS.COACH_SPORTS).forEach(function (r) {
    var sport = cleanString(String(r.sport), LIMITS.FIELD.sport).toLowerCase();
    if (normalizeEmail(String(r.coachEmail)) === e && sport && out.indexOf(sport) === -1) out.push(sport);
  });
  return out;
}

/** Emails of coaches for a sport (CoachSports). */
function getCoachEmailsForSport(sport) {
  var out = [];
  readRows_(SHEETS.COACH_SPORTS).forEach(function (r) {
    var em = normalizeEmail(String(r.coachEmail));
    if (cleanString(String(r.sport), LIMITS.FIELD.sport).toLowerCase() === sport && isValidEmail(em) && out.indexOf(em) === -1) out.push(em);
  });
  return out;
}

/** Emails of admins who can sign in (invited or active). */
function getAdminEmails() {
  var out = [];
  readRows_(SHEETS.USERS).forEach(function (u) {
    var em = normalizeEmail(String(u.email));
    if (String(u.role).toLowerCase() === ROLES.ADMIN && canSignIn_(u) && isValidEmail(em) && out.indexOf(em) === -1) out.push(em);
  });
  return out;
}

/**
 * Builds the profile used in sessions and responses:
 * {email, name, role, sports: [slug], memberships: [{sport, team}]}
 */
function buildProfile_(user) {
  var role = String(user.role).toLowerCase();
  var email = normalizeEmail(String(user.email));
  var sports = [];
  var memberships = [];
  var ownSport = cleanString(String(user.sport), LIMITS.FIELD.sport).toLowerCase();
  var ownTeam = cleanString(String(user.team), LIMITS.FIELD.team).toLowerCase();
  if (ownSport) {
    sports.push(ownSport);
    memberships.push({ sport: ownSport, team: ownTeam });
  }
  if (role === ROLES.COACH) {
    getCoachSports(email).forEach(function (s) {
      if (sports.indexOf(s) === -1) {
        sports.push(s);
        memberships.push({ sport: s, team: '' });
      }
    });
  }
  if (role === ROLES.ADMIN) {
    ALL_SPORTS.forEach(function (s) {
      if (sports.indexOf(s) === -1) sports.push(s);
    });
  }
  return { email: email, name: String(user.fullName), role: role, sports: sports, memberships: memberships };
}

/** Throws unless the session role is one of the allowed roles. */
function requireRole(session, allowedRoles) {
  if (!session || allowedRoles.indexOf(session.role) === -1) fail_(MESSAGES.FORBIDDEN, 'forbidden');
}

/**
 * Throws unless the session may use the sport.
 * level "view": admin any sport, coach own sports, player own sport.
 * level "manage": admin any sport, coach own sports, players never.
 */
function requireSportAccess(session, sport, level) {
  if (!hasSportAccess_(session, sport, level)) fail_(MESSAGES.FORBIDDEN, 'forbidden');
}

/** Same rules as requireSportAccess, but returns true or false. */
function hasSportAccess_(session, sport, level) {
  var s = cleanString(String(sport || ''), LIMITS.FIELD.sport).toLowerCase();
  if (!session || !s || !session.sports) return false;
  if (session.role === ROLES.ADMIN) return true;
  var mine = session.sports.indexOf(s) !== -1;
  if (session.role === ROLES.COACH) return mine;
  if (session.role === ROLES.PLAYER) return level !== 'manage' && mine;
  return false;
}
