const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config/env');
const { ApiError } = require('../middleware/error.middleware');
const User = require('../models/User');

function issueToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: jwtExpiresIn });
}

async function register(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) throw new ApiError(400, 'email and password are required');
    if (password.length < 8) throw new ApiError(400, 'password must be at least 8 characters');

    if (User.findByEmail(email)) throw new ApiError(409, 'An account with this email already exists');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = User.create({ id: crypto.randomUUID(), email, passwordHash });

    const token = issueToken(user);
    res.status(201).json({ user: User.toPublic(user), token });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) throw new ApiError(400, 'email and password are required');

    const user = User.findByEmail(email);
    if (!user) throw new ApiError(401, 'Invalid email or password');

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw new ApiError(401, 'Invalid email or password');

    const token = issueToken(user);
    res.json({ user: User.toPublic(user), token });
  } catch (err) {
    next(err);
  }
}

function me(req, res, next) {
  try {
    if (!req.user) throw new ApiError(401, 'Authentication required');
    res.json({ user: req.user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me };
