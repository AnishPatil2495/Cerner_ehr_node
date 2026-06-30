'use strict';

const { v4: uuidv4 } = require('uuid');
const { buildAuthorizationUrl, exchangeCodeForToken, storeTokensInSession } = require('../services/authService');
const logger = require('../utils/logger');

async function login(req, res, next) {
  try {
    const state = uuidv4();
    req.session.oauthState = state;

    const authUrl = buildAuthorizationUrl(state);

    logger.info('Redirecting to Cerner authorization', { state });
    res.redirect(authUrl);
  } catch (err) {
    next(err);
  }
}

async function callback(req, res, next) {
  try {
    const { code, state, error, error_description } = req.query;

    if (error) {
      const err = new Error(error_description || error);
      err.status = 400;
      return next(err);
    }

    if (!state || state !== req.session.oauthState) {
      const err = new Error('Invalid OAuth state — possible CSRF attack');
      err.status = 400;
      return next(err);
    }

    if (!code) {
      const err = new Error('Authorization code missing from callback');
      err.status = 400;
      return next(err);
    }

    delete req.session.oauthState;

    const tokenResponse = await exchangeCodeForToken(code);
    storeTokensInSession(req, tokenResponse);

    logger.info('Authentication successful', { patientId: req.session.patientId });

    res.json({
      success: true,
      message: 'Authentication successful',
      patientId: req.session.patientId,
      encounterId: req.session.encounterId,
      expiresIn: req.session.expiresIn,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, callback };
