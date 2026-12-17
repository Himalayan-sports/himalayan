/**
 * Main.gs - web app entry points and router.
 */

function doGet(e) {
  return jsonResponse({ ok: true, service: 'hsc' });
}

/**
 * Route table. "public" actions need no session; every other action needs a valid session
 * token (body.sessionToken) and then checks the role itself.
 */
var ROUTES = {
  joinRequest: { public: true, handler: actionJoinRequest },
  login: { public: true, handler: actionLogin },
  me: { public: false, handler: actionMe },
  logout: { public: false, handler: actionLogout },
  listRequests: { public: false, handler: actionListRequests },
  reviewRequest: { public: false, handler: actionReviewRequest },
  getPrivateData: { public: false, handler: actionGetPrivateData },
  updateTraining: { public: false, handler: actionUpdateTraining },
  updateMatch: { public: false, handler: actionUpdateMatch }
};

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '';
    if (!raw || raw.length > LIMITS.MAX_BODY_CHARS) return jsonResponse(errorResponse_(MESSAGES.INVALID_REQUEST));

    var body;
    try {
      body = JSON.parse(raw);
    } catch (err) {
      return jsonResponse(errorResponse_(MESSAGES.INVALID_REQUEST));
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return jsonResponse(errorResponse_(MESSAGES.INVALID_REQUEST));

    var action = typeof body.action === 'string' ? body.action : '';
    var route = Object.prototype.hasOwnProperty.call(ROUTES, action) ? ROUTES[action] : null;
    if (!route) return jsonResponse(errorResponse_(MESSAGES.UNKNOWN_ACTION));

    // Everything except the public actions needs a valid session token.
    if (!route.public && !getSession(body.sessionToken)) return jsonResponse(errorResponse_(MESSAGES.NOT_SIGNED_IN));

    return jsonResponse(route.handler(body));
  } catch (err) {
    if (err instanceof HscError) return jsonResponse(errorResponse_(err.message));
    // Unexpected error: log only the error name/message (never the request), return a generic message.
    console.error('Unexpected error: ' + (err && err.message));
    return jsonResponse(errorResponse_(MESSAGES.GENERIC_ERROR));
  }
}
