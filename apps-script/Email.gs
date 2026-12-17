/**
 * Email.gs - plain-text English emails with MailApp.
 * One email per notification; the people to notify go in BCC (free quota is about 100 per day).
 */

function siteUrl_() {
  return getProp_(PROP.SITE_URL);
}

/**
 * SITE_URL may be the site address or the members page address. Returns the members and login
 * links (pure; tested). Empty strings when SITE_URL is not set.
 */
function siteLinks_(siteUrl) {
  var base = String(siteUrl || '').trim().replace(/\/+$/, '').replace(/\/members$/, '');
  if (!/^https?:\/\//.test(base)) return { members: '', login: '' };
  return { members: base + '/members/', login: base + '/login/' };
}

/** Sends one email to many people in BCC. Returns true if sent. Never throws. */
function sendBcc_(recipients, subject, body) {
  try {
    var list = recipients.filter(function (e, i, a) {
      return isValidEmail(e) && a.indexOf(e) === i;
    });
    if (!list.length) return false;
    if (MailApp.getRemainingDailyQuota() < list.length) return false;
    var to = Session.getEffectiveUser().getEmail();
    var first = list;
    if (!isValidEmail(to)) {
      to = list[0];
      first = list.slice(1);
    }
    var options = { to: to, subject: subject, body: body, name: 'Himalayan Sports Club' };
    if (first.length) options.bcc = first.join(',');
    MailApp.sendEmail(options);
    return true;
  } catch (err) {
    console.error('Email failed: ' + (err && err.name));
    return false;
  }
}

/** Body of the new join request notification (pure; tested). Only what is needed. */
function buildJoinNotificationBody(req, membersUrl) {
  return [
    'Hello,',
    '',
    'A new join request is waiting for review.',
    '',
    'Name: ' + req.name,
    'Sport: ' + req.sport,
    'Team preference: ' + req.team,
    'Level: ' + req.level,
    '',
    'Review it in the members area: ' + membersUrl,
    '',
    'Himalayan Sports Club'
  ].join('\n');
}

function sendJoinRequestNotification(req) {
  var recipients = getCoachEmailsForSport(req.sport).concat(getAdminEmails());
  var membersUrl = siteLinks_(siteUrl_()).members || '(members area)';
  return sendBcc_(recipients, 'New join request: ' + req.sport, buildJoinNotificationBody(req, membersUrl));
}

function buildApprovalBody(name, loginUrl) {
  return [
    'Hello ' + name + ',',
    '',
    'Your join request has been approved. Welcome to Himalayan Sports Club!',
    '',
    'You can now sign in to the members area. Please use the Google account of this email address:',
    loginUrl,
    '',
    'Himalayan Sports Club'
  ].join('\n');
}

/** Used by the review action (part B). */
function sendApprovalEmail(email, name) {
  var loginUrl = siteLinks_(siteUrl_()).login || '(login page)';
  try {
    if (!isValidEmail(email) || MailApp.getRemainingDailyQuota() < 1) return false;
    MailApp.sendEmail({
      to: email,
      subject: 'Your join request was approved',
      body: buildApprovalBody(cleanString(name, LIMITS.FIELD.name), loginUrl),
      name: 'Himalayan Sports Club'
    });
    return true;
  } catch (err) {
    console.error('Email failed: ' + (err && err.name));
    return false;
  }
}
