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

  var failed = results.filter(function (r) { return !r; }).length;
  console.log(failed === 0 ? 'ALL ' + results.length + ' TESTS PASSED' : failed + ' of ' + results.length + ' TESTS FAILED');
  return failed === 0;
}
