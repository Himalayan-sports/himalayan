/**
 * Tests.gs - run runTests() in the Apps Script editor. Fake data only.
 * Tests pure helpers (no sheets, no mail, no network).
 */

function runTests() {
  var results = [];
  function t(name, cond) {
    results.push(!!cond);
    console.log((cond ? 'PASS ' : 'FAIL ') + name);
  }
  function validBody(over) {
    var b = {
      action: 'joinRequest', name: 'Test Player', age: 25, email: 'Test.Player@example.invalid',
      phone: '+358 40 000 0000', sport: 'football', team: 'red', yearsPlayed: 3, level: 'beginner',
      consent: true, website: ''
    };
    for (var k in over) b[k] = over[k];
    return b;
  }

  // Email
  t('email: valid', isValidEmail('a.b+c@example.invalid'));
  t('email: no at sign', !isValidEmail('example.invalid'));
  t('email: no domain dot', !isValidEmail('a@b'));
  t('email: spaces', !isValidEmail('a b@example.invalid'));
  t('email: too long', !isValidEmail(new Array(260).join('a') + '@example.invalid'));
  t('email: not a string', !isValidEmail(null));
  t('email: normalised to lower case', normalizeEmail('  Foo@Example.INVALID ') === 'foo@example.invalid');

  // Age
  t('age: 17 is under age', checkAge(17).underAge === true);
  t('age: "17" string is under age', checkAge('17').underAge === true);
  t('age: 18 is ok', checkAge(18).valid === true);
  t('age: text is invalid', checkAge('abc').valid === false && checkAge('abc').underAge === false);
  t('age: decimal is invalid', checkAge(20.5).valid === false);
  t('age: 500 is invalid', checkAge(500).valid === false);
  t('age: empty is invalid', checkAge('').valid === false);

  // Formula injection
  t('cell: = prefixed', safeCell('=1+1') === "'=1+1");
  t('cell: + prefixed', safeCell('+358') === "'+358");
  t('cell: - prefixed', safeCell('-5') === "'-5");
  t('cell: @ prefixed', safeCell('@SUM(A1)') === "'@SUM(A1)");
  t('cell: normal text unchanged', safeCell('Hello') === 'Hello');
  t('cell: number unchanged', safeCell(25) === 25);

  // Cleaning and limits
  t('clean: trims', cleanString('  hi  ', 10) === 'hi');
  t('clean: strips control characters', cleanString('a\u0000b\nc\td', 20) === 'a b c d');
  t('clean: limits length', cleanString('abcdefghij', 4) === 'abcd');
  t('clean: non-string object gives empty', cleanString({}, 5) === '');
  t('limit: too long detected', tooLong(new Array(102).join('a'), 100) === true);
  t('limit: within limit', tooLong('abc', 100) === false);

  // Join request validation
  var ok = validateJoinRequest(validBody({}));
  t('join: valid request passes', ok.ok === true);
  t('join: email normalised', ok.ok && ok.clean.email === 'test.player@example.invalid');
  t('join: under 18 message', validateJoinRequest(validBody({ age: 16 })).error === MESSAGES.UNDER_AGE);
  t('join: missing name', validateJoinRequest(validBody({ name: '' })).ok === false);
  t('join: bad email', validateJoinRequest(validBody({ email: 'nope' })).ok === false);
  t('join: kids-football not allowed', validateJoinRequest(validBody({ sport: 'kids-football' })).ok === false);
  t('join: unknown sport', validateJoinRequest(validBody({ sport: 'cricket' })).ok === false);
  t('join: volleyball-women allowed', validateJoinRequest(validBody({ sport: 'volleyball-women' })).ok === true);
  t('join: no-preference team allowed', validateJoinRequest(validBody({ team: 'no-preference' })).ok === true);
  t('join: unknown team', validateJoinRequest(validBody({ team: 'green' })).ok === false);
  t('join: unknown level', validateJoinRequest(validBody({ level: 'pro' })).ok === false);
  t('join: no consent', validateJoinRequest(validBody({ consent: false })).ok === false);
  t('join: consent must be boolean true', validateJoinRequest(validBody({ consent: 'yes' })).ok === false);
  t('join: name too long', validateJoinRequest(validBody({ name: new Array(150).join('a') })).ok === false);
  t('join: years played text', validateJoinRequest(validBody({ yearsPlayed: 'many' })).ok === false);
  t('join: years played negative', validateJoinRequest(validBody({ yearsPlayed: -1 })).ok === false);
  t('join: object in a field', validateJoinRequest(validBody({ name: { a: 1 } })).ok === false);
  t('join: bad phone', validateJoinRequest(validBody({ phone: 'abc' })).ok === false);
  t('join: formula in name stays text', validateJoinRequest(validBody({ name: '=HYPERLINK("x")' })).ok === true);
  t('join: null body', validateJoinRequest(null).ok === false);

  // Google token payload checks
  var now = 1000000;
  var info = { aud: 'fake-client-id', iss: 'accounts.google.com', exp: String(now + 100), email: 'U@example.invalid', email_verified: 'true' };
  var copy = function (over) { var o = {}; for (var k in info) o[k] = info[k]; for (var j in over) o[j] = over[j]; return o; };
  t('token: valid', checkTokenInfo_(info, 'fake-client-id', now).email === 'u@example.invalid');
  t('token: wrong audience', checkTokenInfo_(copy({ aud: 'other' }), 'fake-client-id', now) === null);
  t('token: expired', checkTokenInfo_(copy({ exp: String(now - 1) }), 'fake-client-id', now) === null);
  t('token: email not verified', checkTokenInfo_(copy({ email_verified: 'false' }), 'fake-client-id', now) === null);
  t('token: wrong issuer', checkTokenInfo_(copy({ iss: 'evil.example' }), 'fake-client-id', now) === null);

  // Email body
  var body = buildJoinNotificationBody({ name: 'Test Player', sport: 'football', team: 'red', level: 'beginner' }, 'https://site.example.invalid/members');
  t('mail: has name and link, no contact details', body.indexOf('Test Player') !== -1 && body.indexOf('/members') !== -1 && body.indexOf('@') === -1);


  // Site links
  var links = siteLinks_('https://site.example.invalid/base/members/');
  t('links: members url from members address', links.members === 'https://site.example.invalid/base/members/');
  t('links: login url from members address', links.login === 'https://site.example.invalid/base/login/');
  t('links: base address works too', siteLinks_('https://site.example.invalid/base').login === 'https://site.example.invalid/base/login/');
  t('links: empty when not set', siteLinks_('').members === '');
  t('mail: approval body mentions Google account', buildApprovalBody('Test Player', 'https://x.example.invalid/login/').indexOf('Google account') !== -1);

  // Roles and sport access (fake sessions)
  var admin = { email: 'admin@example.invalid', role: 'admin', sports: ALL_SPORTS.slice(), memberships: [] };
  var coachF = { email: 'coach@example.invalid', role: 'coach', sports: ['football'], memberships: [{ sport: 'football', team: '' }] };
  var playerR = { email: 'p@example.invalid', role: 'player', sports: ['football'], memberships: [{ sport: 'football', team: 'red' }] };
  var playerB = { email: 'q@example.invalid', role: 'player', sports: ['football'], memberships: [{ sport: 'football', team: 'blue' }] };
  var throws = function (fn) { try { fn(); return false; } catch (err) { return err instanceof HscError; } };
  t('role: admin allowed', !throws(function () { requireRole(admin, ['admin']); }));
  t('role: player refused for coach actions', throws(function () { requireRole(playerR, ['coach', 'admin']); }));
  t('role: no session refused', throws(function () { requireRole(null, ['admin']); }));
  t('sport: admin manages any sport', hasSportAccess_(admin, 'volleyball-men', 'manage'));
  t('sport: coach manages own sport', hasSportAccess_(coachF, 'football', 'manage'));
  t('sport: coach refused other sport', !hasSportAccess_(coachF, 'volleyball-men', 'manage'));
  t('sport: coach refused empty sport', !hasSportAccess_(coachF, '', 'manage'));
  t('sport: player views own sport', hasSportAccess_(playerR, 'football', 'view'));
  t('sport: player cannot manage', !hasSportAccess_(playerR, 'football', 'manage'));
  t('sport: player refused other sport', !hasSportAccess_(playerR, 'volleyball-men', 'view'));
  t('sport: requireSportAccess throws', throws(function () { requireSportAccess(coachF, 'volleyball-women', 'manage'); }));

  // Private data filtering
  var rows = [
    { sport: 'football', team: 'red', id: '1' }, { sport: 'football', team: 'blue', id: '2' },
    { sport: 'football', team: '', id: '3' }, { sport: 'volleyball-men', team: 'red', id: '4' }
  ];
  var ids = function (list) { return list.map(function (r) { return r.id; }).join(','); };
  t('private: admin sees all', ids(filterRowsForProfile_(admin, rows)) === '1,2,3,4');
  t('private: coach sees own sport only', ids(filterRowsForProfile_(coachF, rows)) === '1,2,3');
  t('private: red player sees red and all-team rows', ids(filterRowsForProfile_(playerR, rows)) === '1,3');
  t('private: blue player does not see red', ids(filterRowsForProfile_(playerB, rows)) === '2,3');
  t('private: player without sport sees nothing', filterRowsForProfile_({ role: 'player', sports: [], memberships: [] }, rows).length === 0);

  // Matches: dates
  t('date: add days', addDaysText_('2026-03-01', -14) === '2026-02-15');
  t('date: real date', isRealDate_('2026-02-28') && !isRealDate_('2026-02-30') && !isRealDate_('26-1-1'));
  var ms = prepareMatches_([
    { date: '2026-06-01', time: '18:00', id: 'old' }, { date: '2026-06-20', time: '18:00', id: 'recent' },
    { date: '2026-07-01', time: '19:00', id: 'later' }, { date: '2026-06-30', time: '10:00', id: 'soon' }
  ], '2026-06-28');
  t('matches: hides older than 14 days, upcoming first', ids(ms) === 'soon,later,recent');
  t('training: sorted by weekday then time', ids(sortTraining_([
    { day: 'Tuesday', startTime: '18:00', id: 'b' }, { day: 'Monday', startTime: '19:00', id: 'a2' }, { day: 'Monday', startTime: '17:00', id: 'a1' }
  ])) === 'a1,a2,b');

  // Training and match validation
  var tr = function (over) {
    var b = { sport: 'football', team: 'red', day: 'monday', startTime: '18:00', endTime: '19:30', locationName: 'Test Hall', notes: 'Bring shoes' };
    for (var k in over) b[k] = over[k];
    return validateTraining(b);
  };
  t('training: valid', tr({}).ok && tr({}).clean.day === 'Monday');
  t('training: empty team allowed', tr({ team: '' }).ok);
  t('training: bad day', !tr({ day: 'someday' }).ok);
  t('training: bad time', !tr({ startTime: '25:00' }).ok);
  t('training: end before start', !tr({ endTime: '17:00' }).ok);
  t('training: formula refused', !tr({ locationName: '=1+1' }).ok);
  t('training: notes too long', !tr({ notes: new Array(400).join('a') }).ok);
  t('training: location required', !tr({ locationName: '' }).ok);
  t('training: unknown sport', !tr({ sport: 'cricket' }).ok);
  var mt = function (over) {
    var b = { sport: 'volleyball-men', team: 'blue', date: '2026-07-01', time: '19:00', opponent: 'Test Opponent', location: 'Test Hall', notes: '' };
    for (var k in over) b[k] = over[k];
    return validateMatch(b);
  };
  t('match: valid', mt({}).ok);
  t('match: bad date', !mt({ date: '2026-13-01' }).ok);
  t('match: bad time', !mt({ time: '7pm' }).ok);
  t('match: formula in opponent refused', !mt({ opponent: '@cmd' }).ok);
  t('match: opponent optional', mt({ opponent: '' }).ok);

  // Review rules
  var pending = { id: 'r1', sport: 'football', status: 'pending_review', email: 'x@example.invalid' };
  var reviewOk = function (p, req, d, u) { return !throws(function () { assertCanReview_(p, req, d, u); }); };
  t('review: coach approves own sport', reviewOk(coachF, pending, 'approve', null));
  t('review: coach rejects own sport', reviewOk(coachF, pending, 'reject', null));
  t('review: admin any sport', reviewOk(admin, { sport: 'volleyball-men', status: 'pending_review' }, 'approve', null));
  t('review: coach refused other sport', !reviewOk(coachF, { sport: 'volleyball-men', status: 'pending_review' }, 'approve', null));
  t('review: player refused', !reviewOk(playerR, pending, 'approve', null));
  t('review: only once', !reviewOk(admin, { sport: 'football', status: 'approved' }, 'approve', null));
  t('review: bad decision', !reviewOk(admin, pending, 'maybe', null));
  t('review: missing request', !reviewOk(admin, null, 'approve', null));
  t('review: coach cannot re-enable disabled user', !reviewOk(coachF, pending, 'approve', { status: 'disabled' }));
  t('review: admin can re-enable disabled user', reviewOk(admin, pending, 'approve', { status: 'disabled' }));
  t('review: coach can reject even if user disabled', reviewOk(coachF, pending, 'reject', { status: 'disabled' }));

  // Request listing
  var reqs = [
    { id: 'a', sport: 'football', status: 'pending_review', createdAt: '2026-01-01T10:00:00', reviewedAt: '' },
    { id: 'b', sport: 'football', status: 'approved', createdAt: '2026-06-01T10:00:00', reviewedAt: '2026-06-02T10:00:00' },
    { id: 'c', sport: 'football', status: 'rejected', createdAt: '2026-01-05T10:00:00', reviewedAt: '2026-01-06T10:00:00' },
    { id: 'd', sport: 'volleyball-men', status: 'pending_review', createdAt: '2026-06-03T10:00:00', reviewedAt: '' }
  ];
  t('list: coach sees own sport, pending first, old reviewed hidden', ids(selectRequestsForProfile_(coachF, reqs, '2026-05-01')) === 'a,b');
  t('list: admin sees all recent', ids(selectRequestsForProfile_(admin, reqs, '2026-05-01')) === 'd,a,b');
  t('list: player sees none', selectRequestsForProfile_(playerR, reqs, '2026-05-01').length === 0);

  var failed = results.filter(function (r) { return !r; }).length;
  console.log(failed === 0 ? 'ALL ' + results.length + ' TESTS PASSED' : failed + ' of ' + results.length + ' TESTS FAILED');
  return failed === 0;
}
