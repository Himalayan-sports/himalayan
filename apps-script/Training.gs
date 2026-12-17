/**
 * Training.gs - training times (private). Columns: id, sport, team, day, startTime, endTime, locationName, notes.
 */

/** Pure validation. team may be empty (all teams of the sport). */
function validateTraining(body) {
  var bad = { ok: false, error: MESSAGES.INVALID_REQUEST };
  if (!body || typeof body !== 'object') return bad;
  var sport = typeof body.sport === 'string' ? body.sport.trim().toLowerCase() : '';
  if (ALL_SPORTS.indexOf(sport) === -1) return bad;
  var team = typeof body.team === 'string' ? body.team.trim().toLowerCase() : '';
  if (team !== '' && team !== 'red' && team !== 'blue') return bad;
  var day = typeof body.day === 'string' ? body.day.trim().toLowerCase() : '';
  if (DAYS.indexOf(day) === -1) return bad;
  if (!isValidTime_(body.startTime) || !isValidTime_(body.endTime)) return bad;
  if (body.endTime <= body.startTime) return bad;
  var loc = textField_(body.locationName, LIMITS.FIELD.location, true);
  var notes = textField_(body.notes, LIMITS.FIELD.note, false);
  if (loc === null || notes === null) return bad;
  return {
    ok: true,
    clean: {
      sport: sport, team: team, day: day.charAt(0).toUpperCase() + day.slice(1),
      startTime: body.startTime, endTime: body.endTime, locationName: loc, notes: notes
    }
  };
}

/** Action "updateTraining": body {op, id?, sport, team, day, startTime, endTime, locationName, notes}. */
function actionUpdateTraining(body) {
  return manageRow_(SHEETS.TRAINING, body, validateTraining);
}
