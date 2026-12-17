/**
 * Config.gs - constants shared by every file.
 * No real club data here: emails, client IDs and URLs live in Script Properties
 * (GOOGLE_CLIENT_ID, SITE_URL, optional SPREADSHEET_ID) or in the Sheet.
 */

var TIME_ZONE = 'Europe/Helsinki';

// Sheet (tab) names.
var SHEETS = {
  USERS: 'Users',
  JOIN_REQUESTS: 'JoinRequests',
  TRAINING: 'Training',
  INTERNAL_MATCHES: 'InternalMatches',
  EVENTS: 'Events',
  ACHIEVEMENTS: 'Achievements',
  GALLERY: 'Gallery',
  SETTINGS: 'Settings',
  COACH_SPORTS: 'CoachSports'
};

// Column order per sheet, exactly as in docs/google-sheets-plan.md.
var COLUMNS = {
  Users: ['id', 'fullName', 'email', 'role', 'sport', 'team', 'status', 'createdAt'],
  JoinRequests: ['id', 'createdAt', 'name', 'age', 'email', 'phone', 'sport', 'team', 'yearsPlayed', 'level', 'status', 'reviewedBy', 'notes', 'reviewedAt'],
  Training: ['id', 'sport', 'team', 'day', 'startTime', 'endTime', 'locationName', 'notes'],
  InternalMatches: ['id', 'sport', 'team', 'date', 'time', 'opponent', 'location', 'notes'],
  Events: ['id', 'title', 'sport', 'date', 'endDate', 'time', 'location', 'description', 'image'],
  Achievements: ['id', 'title', 'sport', 'team', 'year', 'result', 'description', 'image'],
  Gallery: ['id', 'title', 'type', 'src', 'sport', 'year', 'event', 'category'],
  Settings: ['key', 'value'],
  CoachSports: ['coachEmail', 'sport']
};

var ROLES = { PLAYER: 'player', COACH: 'coach', ADMIN: 'admin' };
var ROLE_LIST = ['player', 'coach', 'admin'];

var USER_STATUS = { INVITED: 'invited', ACTIVE: 'active', DISABLED: 'disabled' };
var USER_STATUS_LIST = ['invited', 'active', 'disabled'];

var REQUEST_STATUS = { PENDING: 'pending_review', APPROVED: 'approved', REJECTED: 'rejected' };
var REQUEST_STATUS_LIST = ['pending_review', 'approved', 'rejected'];

// Sport slugs (same as src/data/sports.json). Join requests accept adult sports only.
var ADULT_SPORTS = ['football', 'volleyball-men', 'volleyball-women'];
var ALL_SPORTS = ['football', 'volleyball-men', 'volleyball-women', 'kids-football'];

// Same values the join form sends.
var TEAMS = ['red', 'blue', 'no-preference'];
var LEVELS = ['beginner', 'intermediate', 'advanced'];

var DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
var EVENT_TYPES = ['image', 'video'];
var GALLERY_CATEGORIES = ['sport', 'event', 'achievement'];

var LIMITS = {
  SESSION_SECONDS: 6 * 60 * 60,      // 6 hours (also the CacheService maximum)
  MAX_REQUESTS_PER_EMAIL_PER_DAY: 5,
  MIN_AGE: 18,
  MAX_AGE: 120,
  MAX_YEARS_PLAYED: 80,
  MAX_BODY_CHARS: 10000,
  RECENT_REQUEST_DAYS: 60,
  HIDE_MATCHES_AFTER_DAYS: 14,
  LOCK_WAIT_MS: 20000,
  FIELD: {
    name: 100,
    email: 254,
    phone: 30,
    sport: 40,
    team: 20,
    level: 20,
    website: 200,
    note: 300,
    day: 12,
    time: 5,
    date: 10,
    location: 100,
    opponent: 100,
    id: 40,
    idToken: 4096,
    sessionToken: 200
  }
};

// Script Properties keys.
var PROP = {
  GOOGLE_CLIENT_ID: 'GOOGLE_CLIENT_ID',
  SITE_URL: 'SITE_URL',
  SPREADSHEET_ID: 'SPREADSHEET_ID' // only needed if the script is not bound to the Sheet
};

var MESSAGES = {
  GENERIC_ERROR: 'Something went wrong. Please try again later.',
  UNDER_AGE: 'This form is for players aged 18 and over. For junior players, please contact the club officials.',
  NOT_APPROVED: 'This Google account has not been approved yet.',
  INVALID_REQUEST: 'Please check the form and try again.',
  NOT_SIGNED_IN: 'Please sign in again.',
  FORBIDDEN: 'You do not have access to this.',
  UNKNOWN_ACTION: 'Unknown action.',
  TOO_MANY: 'Too many requests. Please try again tomorrow or contact the club.',
  ALREADY_REVIEWED: 'This request has already been reviewed.',
  REENABLE: 'This account is disabled. Please ask an admin.',
  BUSY: 'The service is busy. Please try again in a moment.'
};
