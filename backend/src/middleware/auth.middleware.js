const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const { ApiError } = require('./error.middleware');
const User = require('../models/User');

// Attaches req.user when a valid Bearer token is present; does not block
// the request if there isn't one — routes decide whether to require it.
function attachUser(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme === 'Bearer' && token) {
    try {
      const payload = jwt.verify(token, jwtSecret);
      const user = User.findById(payload.sub);
      if (user) req.user = User.toPublic(user);
    } catch {
      // invalid/expired token -> treated as anonymous
    }
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) return next(new ApiError(401, 'Authentication required'));
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Authentication required'));
    if (!roles.includes(req.user.role)) return next(new ApiError(403, 'Forbidden'));
    next();
  };
}

module.exports = { attachUser, requireAuth, requireRole };
