'use strict';

const axios = require('axios');
const { authConfig } = require('../config/auth');
const logger = require('../utils/logger');

function buildAuthorizationUrl(state) {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: authConfig.clientId,
    redirect_uri: authConfig.redirectUri,
    scope: authConfig.scopes.join(' '),
    state,
    aud: authConfig.fhirBaseUrl,
  });

  return `${authConfig.authorizationUrl}?${params.toString()}`;
}

async function exchangeCodeForToken(code) {
  logger.info('Exchanging authorization code for access token');

  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: authConfig.redirectUri,
    client_id: authConfig.clientId,
  });

  if (authConfig.clientSecret) {
    params.append('client_secret', authConfig.clientSecret);
  }

  const response = await axios.post(authConfig.tokenUrl, params.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  logger.info('Access token obtained successfully', {
    tokenType: response.data.token_type,
    expiresIn: response.data.expires_in,
    scope: response.data.scope,
  });

  return response.data;
}

function storeTokensInSession(req, tokenResponse) {
  req.session.accessToken = tokenResponse.access_token;
  req.session.refreshToken = tokenResponse.refresh_token || null;
  req.session.expiresIn = tokenResponse.expires_in;
  req.session.patientId = tokenResponse.patient || null;
  req.session.encounterId = tokenResponse.encounter || null;
  req.session.tokenIssuedAt = Date.now();
}

module.exports = { buildAuthorizationUrl, exchangeCodeForToken, storeTokensInSession };
