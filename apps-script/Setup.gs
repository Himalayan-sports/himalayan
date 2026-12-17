/**
 * Setup.gs - one-time setup helpers. Run from the Apps Script editor.
 * setupSheet() only ADDS missing tabs and a missing header row. It never deletes or overwrites data.
 */

var COLUMN_WIDTHS_ = {
  id: 140, fullName: 180, name: 180, email: 220, coachEmail: 220, role: 90, sport: 130, team: 100,
  status: 120, createdAt: 160, age: 60, phone: 140, yearsPlayed: 90, level: 110, reviewedBy: 180,
  notes: 260, day: 100, startTime: 90, endTime: 90, locationName: 200, date: 110, endDate: 110,
  time: 90, opponent: 160, location: 200, title: 220, description: 320, image: 220, src: 260,
  reviewedAt: 160, year: 70, result: 160, type: 90, event: 160, category: 110, key: 200, value: 320
};

function setupSheet() {
  var ss = getSpreadsheet_();
  Object.keys(COLUMNS).forEach(function (name) {
    var cols = COLUMNS[name];
    var sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);

    // Header row: written only when row 1 is empty, so existing data is never touched.
    var headerRange = sheet.getRange(1, 1, 1, cols.length);
    var empty = headerRange.getValues()[0].every(function (c) { return c === ''; });
    if (empty) headerRange.setValues([cols]);
    headerRange.setFontWeight('bold');
    sheet.setFrozenRows(1);

    cols.forEach(function (c, i) {
      sheet.setColumnWidth(i + 1, COLUMN_WIDTHS_[c] || 140);
    });
    applyValidation_(sheet, name, cols);
  });

  // Timestamps, days, dates and times stay plain text so Sheets does not convert them.
  var textColumns = {
    Users: ['createdAt'],
    JoinRequests: ['createdAt', 'reviewedAt'],
    Training: ['day', 'startTime', 'endTime'],
    InternalMatches: ['date', 'time']
  };
  Object.keys(textColumns).forEach(function (name) {
    textColumns[name].forEach(function (c) {
      getSheet_(name).getRange(2, COLUMNS[name].indexOf(c) + 1, 998, 1).setNumberFormat('@');
    });
  });

  console.log('setupSheet done. Run checkSetup() next.');
}

function setList_(sheet, cols, column, values) {
  var i = cols.indexOf(column);
  if (i === -1) return;
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build();
  sheet.getRange(2, i + 1, 998, 1).setDataValidation(rule);
}

function applyValidation_(sheet, name, cols) {
  if (name === SHEETS.USERS) {
    setList_(sheet, cols, 'role', ROLE_LIST);
    setList_(sheet, cols, 'status', USER_STATUS_LIST);
    setList_(sheet, cols, 'sport', ALL_SPORTS);
    setList_(sheet, cols, 'team', TEAMS);
  } else if (name === SHEETS.JOIN_REQUESTS) {
    setList_(sheet, cols, 'status', REQUEST_STATUS_LIST);
    setList_(sheet, cols, 'sport', ADULT_SPORTS);
    setList_(sheet, cols, 'team', TEAMS);
    setList_(sheet, cols, 'level', LEVELS);
  } else if (name === SHEETS.TRAINING || name === SHEETS.INTERNAL_MATCHES || name === SHEETS.ACHIEVEMENTS) {
    setList_(sheet, cols, 'sport', ALL_SPORTS);
    setList_(sheet, cols, 'team', TEAMS.slice(0, 2));
  } else if (name === SHEETS.EVENTS) {
    setList_(sheet, cols, 'sport', ALL_SPORTS);
  } else if (name === SHEETS.GALLERY) {
    setList_(sheet, cols, 'sport', ALL_SPORTS);
    setList_(sheet, cols, 'type', EVENT_TYPES);
    setList_(sheet, cols, 'category', GALLERY_CATEGORIES);
  } else if (name === SHEETS.COACH_SPORTS) {
    setList_(sheet, cols, 'sport', ALL_SPORTS);
  }
}

/** Logs what is missing. Logs no personal data. */
function checkSetup() {
  var problems = [];
  if (!getProp_(PROP.GOOGLE_CLIENT_ID)) problems.push('Script Property missing: ' + PROP.GOOGLE_CLIENT_ID);
  if (!getProp_(PROP.SITE_URL)) problems.push('Script Property missing: ' + PROP.SITE_URL + ' (email links will be empty)');

  var ss = null;
  try {
    ss = getSpreadsheet_();
  } catch (err) {
    problems.push('Spreadsheet not reachable (bind the script to the Sheet, or set ' + PROP.SPREADSHEET_ID + ')');
  }
  if (ss) {
    Object.keys(COLUMNS).forEach(function (name) {
      var sheet = ss.getSheetByName(name);
      if (!sheet) {
        problems.push('Tab missing: ' + name);
        return;
      }
      var header = sheet.getRange(1, 1, 1, COLUMNS[name].length).getValues()[0];
      if (header.join('|') !== COLUMNS[name].join('|')) problems.push('Header of tab ' + name + ' does not match the plan');
    });
    if (ss.getSheetByName(SHEETS.USERS)) {
      var hasAdmin = readRows_(SHEETS.USERS).some(function (u) {
        return String(u.role).toLowerCase() === ROLES.ADMIN && canSignIn_(u);
      });
      if (!hasAdmin) problems.push('No admin user yet: add a row in Users with role admin and status invited or active');
    }
  }
  if (problems.length) {
    console.log('Setup problems:\n- ' + problems.join('\n- '));
  } else {
    console.log('Setup OK.');
  }
  return problems;
}
