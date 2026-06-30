'use strict';

function requireAuth(req, res, next) {
  if (!req.session || !req.session.accessToken) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized — please authenticate via GET /auth/login',
      status: 401,
    });
  }
  next();
}

module.exports = requireAuth;
