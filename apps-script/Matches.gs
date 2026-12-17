/**
 * Matches.gs - internal matches (private). Columns: id, sport, team, date, time, opponent, location, notes.
 */

/** Pure validation. team may be empty (all teams of the sport). */
function validateMatch(body) {
  var bad = { ok: false, error: MESSAGES.INVALID_REQUEST };
  if (!body || typeof body !== 'object') return bad;
  var sport = typeof body.sport === 'string' ? body.sport.trim().toLowerCase() : '';
  if (ALL_SPORTS.indexOf(sport) === -1) return bad;
  var team = typeof body.team === 'string' ? body.team.trim().toLowerCase() : '';
  if (team !== '' && team !== 'red' && team !== 'blue') return bad;
  if (typeof body.date !== 'string' || !isRealDate_(body.date)) return bad;
  if (!isValidTime_(body.time)) return bad;
  var opponent = textField_(body.opponent, LIMITS.FIELD.opponent, false);
  var loc = textField_(body.location, LIMITS.FIELD.location, true);
  var notes = textField_(body.notes, LIMITS.FIELD.note, false);
  if (opponent === null || loc === null || notes === null) return bad;
  return {
    ok: true,
    clean: { sport: sport, team: team, date: body.date, time: body.time, opponent: opponent, location: loc, notes: notes }
  };
}

/** Action "updateMatch": body {op, id?, sport, team, date, time, opponent, location, notes}. */
function actionUpdateMatch(body) {
  return manageRow_(SHEETS.INTERNAL_MATCHES, body, validateMatch);
}
